// Contratto DOM dei gruppi di controlli: serve a testare la scelta della barra,
// senza simulare il parser HTML o il rendering del browser.
function sharedControls() {
  const userScope = {};
  function button(label, user) {
    return { getAttribute: (name) => name === 'aria-label' ? label : null,
      closest: (selector) => selector.includes('group/user-message') && user ? userScope : null,
    };
  }
  const userButton = button('Copia', true);
  const assistantButtons = [button('Copia', false), button('Read aloud', false)];
  function bar(user, buttons) {
    return {
      getAttribute: (name) => name === 'class' ? 'turn-action-controls' + (user ? '' : ' justify-start') : null,
      closest: (selector) => selector.includes('group/user-message') && user ? userScope : null,
      querySelectorAll: (selector) => selector === 'button' ? buttons : [],
    };
  }
  const userBar = bar(true, [userButton]), assistantBar = bar(false, assistantButtons);
  userButton.parentElement = userBar;
  for (const value of assistantButtons) value.parentElement = assistantBar;
  const turn = {
    closest: () => null, matches: () => false,
    querySelector: (selector) => selector === '.turn-action-controls' ? userBar : null,
    querySelectorAll: (selector) => selector === '.turn-action-controls' ? [userBar, assistantBar]
      : selector.includes('button') ? [userButton, assistantButtons[0]] : [],
  };
  return { turn, userBar, assistantBar, userButton };
}
module.exports = { sharedControls };
