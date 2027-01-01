# Hop Filler

A Chrome extension that fills web forms with realistic test data, for developers and QA testers.

<p>
  <img src="./screenshots/popup.png" width="340" alt="Hop Filler popup showing the number of fields found and the fill and clear buttons">
  <img src="./screenshots/settings.png" width="340" alt="Hop Filler settings">
</p>

## Features

- **Field detection** from `autocomplete`, `name`, `id`, label and placeholder, in that order.
- **Consistent data**: one identity per fill, with a matching name and email, city, state and ZIP code, and the same value in every password field.
- **Valid values**: respects `min`, `max`, `step`, `minlength`, `maxlength` and, where a known format fits, `pattern`.
- **Framework support**: dispatches the events that React, Vue and Angular listen for.
- **Safe data**: emails and URLs use reserved example domains, phone numbers use the fictional 555-01XX range, and the card number is a standard test number.
- **Minimal permissions**: runs only when you open the popup or press a shortcut, and only on the current tab.

Hidden, disabled and read-only fields are left alone.

## Installation

The extension is not in the Chrome Web Store yet. To load it from source:

1. Clone the repository. The built files are included, so there is no build step.
   ```bash
   git clone https://github.com/hopekali04/hop-filler.git
   ```
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `hop-filler` folder.

Requires Chrome 111 or later.

## Usage

Open the popup and click **Fill all fields** or **Clear all fields**, or use the keyboard:

| Action | Windows, Linux | macOS |
| --- | --- | --- |
| Fill fields | `Ctrl+Shift+F` | `Cmd+Shift+F` |
| Clear fields | `Ctrl+Shift+X` | `Cmd+Shift+X` |

After a shortcut, the toolbar icon briefly shows how many fields were affected. Change shortcuts at `chrome://extensions/shortcuts`; the popup shows the ones in use.

<img src="./screenshots/filled-form.png" width="600" alt="A registration form filled by Hop Filler">

### Settings

| Setting | Effect |
| --- | --- |
| Randomize data | Uses new values on every fill. When off, every fill repeats the same values. |
| Fill password fields | Includes password fields. |
| Fill payment and URL fields | Includes card number, expiry, security code and URL fields. |
| Phone format | `(212) 555-0123` or `+12125550123`. |

### Limitations

- Fields in iframes from another site are not filled, because the extension only has access to the current site.
- Radio buttons controlled by React cannot be cleared, because a user cannot deselect them either.
- Browser pages and the Chrome Web Store do not allow extensions.

## Development

Requires Node.js 20 or later.

```bash
npm install
npm run build   # compile popup/popup.jsx to popup/popup.js
npm test        # run the unit tests
npm run package # create hop-filler.zip (needs the zip command)
```

Reload the extension at `chrome://extensions` after a change. `test/fixtures/form.html` is a form that covers the supported field types; serve it over HTTP to try the extension on it.

| Path | Purpose |
| --- | --- |
| `background.js` | Service worker that handles keyboard shortcuts |
| `content.js` | Finds, classifies, fills and clears fields |
| `shared/actions.js` | Settings, and running `content.js` in a tab |
| `utils/dataGenerator.js` | Generates the test data |
| `popup/` | React popup; edit `popup.jsx`, not the generated `popup.js` |
| `vendor/` | Production builds of React 18 |

To support a new kind of field, add a rule to `KIND_RULES` and a value to `textCandidates()` in `content.js`, then a case to `test/classify.test.js`.

## License

[MIT](LICENSE)
