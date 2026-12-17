/* Contratti di due content script verso un solo writer: nessuna API Chrome reale. */
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const {createStore,KEY,EPOCH_KEY}=require('../src/storage/store.js');
const moduleSource=fs.readFileSync(path.join(__dirname,'../src/storage/store.js'),'utf8');
const clientSource=fs.readFileSync(path.join(__dirname,'../src/storage/records.js'),'utf8');
function environment() {
  const data={}, changes=new Set(), sent=[];
  const area={
    async get(key){return structuredClone({[key]:data[key]});},
    async set(values){
      const events=Object.fromEntries(Object.entries(values).map(([key,value])=>[key,{oldValue:data[key],newValue:value}]));
      Object.assign(data,structuredClone(values));
      for(const listener of changes) listener(events,'local');
    },
  };
  let writer=createStore(area), hold=null, snapshotReply=null;
  function client() {
    const failures=[];
    const root={console:{warn(){}},PromptFit:{diagnostics:{fail(err){failures.push(err);},invalidate(){}}},
      chrome:{storage:{onChanged:{addListener(fn){changes.add(fn);},removeListener(fn){changes.delete(fn);}}},
        runtime:{async sendMessage(message){
          sent.push(structuredClone(message));
          const replyBarrier=message.operation==='snapshot' ? snapshotReply : null;
          if(replyBarrier) snapshotReply=null;
          if(hold && message.operation==='save') { const wait=hold; hold=null; await wait.promise; }
          try {
            const result=message.operation==='save'?await writer.save(message.record,message.epoch)
              :message.operation==='clear'?await writer.clear():await writer.snapshot();
            if(replyBarrier) await replyBarrier.promise;
            return {ok:true,...result};
          } catch(err){return {ok:false,error:err.message};}
        }}},
    };
    vm.createContext(root);vm.runInContext(moduleSource,root);vm.runInContext(clientSource,root);
    return {storage:root.PromptFit.storage,root,failures};
  }
  return {client,data,sent, snapshot:()=>writer.snapshot(),
    restart(){writer=createStore(area);},
    delayNextSave(){
      let release; const promise=new Promise(resolve=>{release=resolve;});
      hold={promise};return release;
    },
    delayNextSnapshotReply(){
      let release;const promise=new Promise(resolve=>{release=resolve;});
      snapshotReply={promise};return release;
    },
  };
}
const record=(id)=>({id,ts:1,site:'chatgpt',conversationKey:'/c/test',methodId:'method-a'});
test('client di schede diverse conservano tutti i record tramite un solo writer',async()=>{
  const env=environment(),a=env.client(),b=env.client();
  await Promise.all([a.storage.loadAll(),b.storage.loadAll()]);
  await Promise.all([a.storage.save(record('one')),b.storage.save(record('two'))]);
  assert.equal((await env.snapshot()).records.length,2);
  assert.equal(env.sent.filter(m=>m.operation==='save').length,2);
});
test('una save iniziata prima di Azzera e consegnata dopo viene rifiutata',async()=>{
  const env=environment(),a=env.client(),b=env.client();
  await Promise.all([a.storage.loadAll(),b.storage.loadAll()]);
  const release=env.delayNextSave();
  const old=a.storage.save(record('old'));
  await new Promise(resolve=>setImmediate(resolve));
  await b.storage.clearAll();
  release();
  const result=await old;
  assert.equal(result.stale,true);
  assert.equal((await env.snapshot()).records.length,0);
  assert.equal((await a.storage.save(record('new'))).accepted,true);
});
test('il client appena riaperto legge la epoch persistente dopo un riavvio',async()=>{
  const env=environment(),a=env.client();
  await a.storage.loadAll();await a.storage.clearAll();env.restart();
  const b=env.client();
  assert.equal((await b.storage.save(record('new'))).accepted,true);
  assert.equal(env.data[EPOCH_KEY],1);
  assert.equal((await b.storage.loadAll()).length,1);
});
test('i messaggi verso il writer non contengono il testo di prompt e risposta',async()=>{
  const env=environment(),a=env.client();
  await a.storage.save({...record('new'),text:'TESTO_PRIVATO',prompt:'TESTO_PRIVATO'});
  assert.doesNotMatch(JSON.stringify(env.sent),/TESTO_PRIVATO/);
  assert.doesNotMatch(JSON.stringify(env.data[KEY]),/TESTO_PRIVATO/);
});
test('il client reinserito mantiene lo stesso insieme di operazioni pendenti',async()=>{
  const env=environment(),a=env.client();
  await a.storage.loadAll();
  const release=env.delayNextSave(),operation=a.storage.save(record('pending'));
  vm.runInContext(clientSource,a.root);
  assert.equal(a.root.PromptFit.storage,a.storage);
  release();await operation;await a.storage.flush();
  assert.equal((await env.snapshot()).records.length,1);
});

test('un salvataggio preparato prima di clear resta obsoleto anche se attende lo snapshot iniziale',async()=>{
  const env=environment(),b=env.client();await b.storage.loadAll();
  const release=env.delayNextSnapshotReply(),a=env.client();
  const old=a.storage.save(record('old'));
  await new Promise(resolve=>setImmediate(resolve));
  await b.storage.clearAll();release();
  assert.equal((await old).stale,true);
  assert.equal((await env.snapshot()).records.length,0);
});

test('una risposta snapshot ritardata non riporta indietro la epoch di un salvataggio nuovo',async()=>{
  const env=environment(),b=env.client();await b.storage.loadAll();
  const release=env.delayNextSnapshotReply(),a=env.client();
  await new Promise(resolve=>setImmediate(resolve));
  await b.storage.clearAll();
  const fresh=a.storage.save(record('after-clear'));release();
  assert.equal((await fresh).accepted,true);
  assert.equal((await env.snapshot()).records[0].id,'after-clear');
});

test('loadAll non ripristina uno snapshot vecchio consegnato dopo Azzera',async()=>{
  const env=environment(),a=env.client(),b=env.client();
  await Promise.all([a.storage.loadAll(),b.storage.loadAll()]);
  await a.storage.save(record('old'));
  const release=env.delayNextSnapshotReply();
  const loading=a.storage.loadAll();
  await new Promise(resolve=>setImmediate(resolve));
  await b.storage.clearAll();release();
  assert.equal((await loading).length,0);
});

test('la cancellazione notifica i client una sola volta e permette di disiscriversi',async()=>{
  const env=environment(),a=env.client();await a.storage.loadAll();
  let resets=0;const unsubscribe=a.storage.onReset(()=>resets++);
  await a.storage.clearAll();assert.equal(resets,1);
  unsubscribe();await a.storage.clearAll();assert.equal(resets,1);
});

