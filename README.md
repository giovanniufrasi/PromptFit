<img src="icons/icon128.png" width="88" alt="PromptFit logo">

# PromptFit

**Energy, emissions and water-use estimates inside ChatGPT.**

PromptFit is a Chrome extension that adds resource-use estimates beneath ChatGPT replies. A popup brings recorded activity together across conversations and offers feedback on prompting habits.

Built by **Giovanni Ufrasi and Giulia** for the Software Engineering course at **Bocconi University**. The project received **10/10**.

![PromptFit showing resource estimates, everyday equivalents and the training dashboard inside ChatGPT](docs/images/dashboard.png)

## Why we built it

Choosing an AI model is easy. Understanding the environmental impact of that choice is harder. PromptFit brings estimates into the conversation, where users choose models and read their answers. Everyday equivalents help make small quantities easier to interpret, while usage history shows how individual replies add up.

The project combines a browser extension, an existing environmental impact model and a local dashboard. Making that integration reliable across ChatGPT's changing interface became a central engineering challenge.

## What it does

- **Adds indicators to individual replies.** Energy in Wh, climate impact in g CO₂e and on-site water use in mL appear beside ChatGPT's response controls.
- **Explains the numbers.** Detail popovers show the estimation range and equivalents such as the running time of a 10 W LED bulb.
- **Tracks usage locally.** View totals for the current conversation or across recorded chats, with time filters and CSV export.
- **Offers optional training feedback.** A daily score, weekly leaves, streaks and rotating tips encourage users to consider model choice, conversation length and reasoning settings.
- **Summarizes longer periods.** Monthly and yearly recaps present recorded usage and prompting habits.
- **Supports six interface languages.** English, Italian, Spanish, French, German and Portuguese.

![Energy estimate for a single reply, with the model, LED equivalent, EcoLogits range and source](docs/images/response-details.png)

## Try it locally

You need desktop Google Chrome. The repository includes the JavaScript bundles required to load the extension.

1. Download this repository through **Code → Download ZIP** and extract it, or clone it with the command below.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the extracted project folder containing `manifest.json`.
5. Open or reload ChatGPT and generate a reply.
6. Click an indicator for details, or open PromptFit from Chrome's extensions menu for the dashboard.

```bash
git clone https://github.com/giovanniufrasi/PromptFit.git
cd PromptFit
```

Hovering over an indicator previews its details. Clicking keeps the panel open, and Escape closes it. Turning training off hides coaching while estimation and recording continue.

## How it works

1. A content script observes page changes through `MutationObserver` and listens for prompt-submission events.
2. The ChatGPT adapter associates each new reply with model information captured from the selector or response metadata.
3. `js-tiktoken`, using `o200k_base`, counts tokens in the visible response text.
4. PromptFit passes the model profile and visible output token count to the bundled EcoLogits.js estimator.
5. The interface converts units and displays the estimates through widgets with Shadow DOM.
6. The content script sends a usage record to a background service worker. It serializes writes to `chrome.storage.local`, and the popup aggregates those records.

Conversation text is processed transiently in the browser. Persistent usage records contain metadata such as token counts, model identity, timestamps and estimates. Calculations run locally in the extension.

## Engineering work

Several details of a dynamic chat interface required explicit handling.

- **Virtualized messages.** ChatGPT can keep hidden copies of content in the DOM. PromptFit checks rendered geometry when selecting message controls.
- **Replaced action bars.** The page can recreate the controls below a reply. The extension restores missing indicators and avoids duplicates.
- **Navigation during generation.** Starting a new conversation can change its URL while a reply is being created. Submission tracking helps associate the model and saved record with the correct answer.
- **Background tabs and concurrent writes.** Scheduling includes a timer fallback for paused animation frames. A shared writer serializes storage operations across tabs.
- **Stable recording.** Repeated scans preserve a single record per response. Deletion invalidates late writes, and opening an existing conversation does not import historical replies into usage totals.

## Development and testing

The extension uses JavaScript, HTML and CSS on Chrome's Manifest V3 platform. EcoLogits.js supplies the impact calculations. `js-tiktoken` supplies tokenization. Development tooling includes Node.js, jsdom and esbuild.

Use **Node.js 24.22.3**, the version documented for this project, to install dependencies and run the checks.

```bash
npm ci
npm test
```

The suite covers estimation and unit conversions, model selection, DOM integration, event scheduling, storage consistency, dashboard logic and interface behavior. Included upstream numerical fixtures check the EcoLogits integration.

| Command | Purpose |
| --- | --- |
| `npm run test:unit` | Run the unit/API subset |
| `npm run build:vendor` | Rebuild the tokenizer bundle |
| `npm run build:ecologits` | Rebuild EcoLogits from the included source |
| `npm run check:ecologits` | Check source hashes and bundle consistency |
| `npm run build:zip` | Package the project, using Python 3 |

## Estimation scope and limitations

The main estimate covers **visible output tokens** using a catalog model profile. Prompt input, conversation history, hidden reasoning, images and tool activity fall outside that calculation. The chosen reasoning level does not directly multiply the displayed estimate. Training uses separate heuristics to assess reasoning behavior.

Hardware and data-center conditions come from EcoLogits assumptions. Proprietary model details may be incomplete, and returned ranges reflect modeling assumptions. PromptFit displays the midpoint of each range. Some screenshots abbreviate climate impact as CO₂, while the underlying quantity is CO₂-equivalent.

When a dedicated profile is missing, PromptFit marks a reference estimate with **≈**. The bundled catalog is a snapshot and needs maintenance as new models appear. Coaching rules also use project-specific thresholds, so a suggestion to try a lighter model requires the user to judge whether its answer meets the task's needs.

ChatGPT interface changes can affect detection. The dashboard covers responses successfully recorded by the extension in the browser.

## Explore the code

| Location | Responsibility |
| --- | --- |
| `manifest.json` | Extension configuration, permissions and entry points |
| `src/content.js` | Page lifecycle and coordination |
| `src/adapters/chatgpt.js` | ChatGPT-specific detection and text extraction |
| `src/tokenizer/` | Token counting and fallback |
| `src/estimator/` | Profile selection and estimator integration |
| `src/ui/` | Indicators, detail panels, localization and formatting |
| `src/storage/` | Records, background writer, reporting and training rules |
| `popup/` and `wrapped/` | Dashboard and recap interfaces |
| `test/` | Unit and simulated-DOM tests |
| `vendor/` | Bundled dependencies and EcoLogits source |
| `docs/` and `notebook/` | Methodology, development history and experiments |

The active scripts are listed in `manifest.json`. Earlier estimators and experiments remain in the repository as development history. Detailed methodology and architecture notes are available in Italian.

## Credits and documentation

PromptFit's work covers the browser integration, response tracking, profile handling, interface, storage and coaching. EcoLogits provides the impact models and catalog data. `js-tiktoken` provides the tokenization implementation.

- [Methodology](docs/METODOLOGIA.md)
- [Architecture](docs/ARCHITETTURA.md)
- [Third-party notices and licenses](THIRD_PARTY_NOTICES.md)
- [EcoLogits](https://ecologits.ai/)
- [EcoLogits.js source included in this repository](vendor/ecologits.js-3.0.0/README.md)
- [js-tiktoken](https://github.com/dqbd/tiktoken)
