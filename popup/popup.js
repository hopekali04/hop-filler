const {
  useState,
  useEffect,
  useRef
} = React;
const TABS = [{
  id: 'fill',
  label: 'Fill'
}, {
  id: 'settings',
  label: 'Settings'
}];
const TOGGLES = [{
  key: 'alwaysRandomize',
  label: 'Randomize data',
  hint: 'Use new values on every fill. Turn off to repeat the same values.'
}, {
  key: 'fillPasswords',
  label: 'Fill password fields',
  hint: 'Every password field on the page gets the same value.'
}, {
  key: 'includeSpecialFields',
  label: 'Fill payment and URL fields',
  hint: 'Uses a test card number that cannot be charged.'
}];
const pluralize = count => `${count} ${count === 1 ? 'field' : 'fields'}`;
async function getActiveTab() {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });
  return tab;
}
function getHost(url) {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
}
function FillPanel({
  page,
  status,
  busy,
  onAction
}) {
  const [shortcuts, setShortcuts] = useState([]);
  useEffect(() => {
    chrome.commands.getAll().then(commands => setShortcuts([{
      label: 'Fill fields',
      name: 'fill-forms'
    }, {
      label: 'Clear fields',
      name: 'clear-forms'
    }].map(({
      label,
      name
    }) => ({
      label,
      keys: commands.find(command => command.name === name)?.shortcut
    }))));
  }, []);
  const disabled = busy || !page.count;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("section", {
    className: "summary"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "summary-count"
  }, page.count ?? '–'), /*#__PURE__*/React.createElement("p", {
    className: "summary-label"
  }, page.count === 1 ? 'fillable field' : 'fillable fields', page.host && /*#__PURE__*/React.createElement("span", {
    className: "summary-host",
    title: page.host
  }, " on ", page.host))), /*#__PURE__*/React.createElement("button", {
    className: "link-button",
    onClick: () => onAction('count'),
    disabled: busy
  }, "Rescan")), /*#__PURE__*/React.createElement("div", {
    className: "actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "button button-primary",
    onClick: () => onAction('fill'),
    disabled: disabled
  }, "Fill all fields"), /*#__PURE__*/React.createElement("button", {
    className: "button",
    onClick: () => onAction('clear'),
    disabled: disabled
  }, "Clear all fields")), /*#__PURE__*/React.createElement("p", {
    className: "status",
    role: "status"
  }, status), /*#__PURE__*/React.createElement("section", {
    className: "shortcuts"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-header"
  }, /*#__PURE__*/React.createElement("h2", null, "Keyboard shortcuts"), /*#__PURE__*/React.createElement("button", {
    className: "link-button",
    onClick: () => chrome.tabs.create({
      url: 'chrome://extensions/shortcuts'
    })
  }, "Edit")), /*#__PURE__*/React.createElement("dl", null, shortcuts.map(({
    label,
    keys
  }) => /*#__PURE__*/React.createElement("div", {
    key: label
  }, /*#__PURE__*/React.createElement("dt", null, label), /*#__PURE__*/React.createElement("dd", null, keys ? /*#__PURE__*/React.createElement("kbd", null, keys) : 'Not set'))))));
}
function SettingsPanel({
  settings,
  onChange,
  error
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "settings"
  }, TOGGLES.map(({
    key,
    label,
    hint
  }) => /*#__PURE__*/React.createElement("label", {
    className: "setting",
    key: key
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "setting-label"
  }, label), /*#__PURE__*/React.createElement("span", {
    className: "setting-hint",
    id: `${key}-hint`
  }, hint)), /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    role: "switch",
    className: "switch",
    "aria-label": label,
    "aria-describedby": `${key}-hint`,
    checked: settings[key],
    onChange: event => onChange({
      [key]: event.target.checked
    })
  }))), /*#__PURE__*/React.createElement("label", {
    className: "setting"
  }, /*#__PURE__*/React.createElement("span", {
    className: "setting-label"
  }, "Phone format"), /*#__PURE__*/React.createElement("select", {
    value: settings.phoneFormat,
    onChange: event => onChange({
      phoneFormat: event.target.value
    })
  }, /*#__PURE__*/React.createElement("option", {
    value: "US"
  }, "(212) 555-0123"), /*#__PURE__*/React.createElement("option", {
    value: "INTERNATIONAL"
  }, "+12125550123"))), /*#__PURE__*/React.createElement("p", {
    className: "status",
    role: "status"
  }, error));
}
function App() {
  const [activeTab, setActiveTab] = useState('fill');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [settingsError, setSettingsError] = useState('');
  const [page, setPage] = useState({
    count: null,
    host: ''
  });
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(true);
  const tabRefs = useRef({});
  const runAction = async (action, currentSettings = settings) => {
    setBusy(true);
    setStatus('');
    try {
      const tab = await getActiveTab();
      const affected = await runInTab(tab.id, action, currentSettings);
      // Filling can reveal or hide fields, so always count again.
      const count = action === 'count' ? affected : await runInTab(tab.id, 'count');
      setPage({
        count,
        host: getHost(tab.url)
      });
      if (action === 'fill') setStatus(`Filled ${pluralize(affected)}.`);else if (action === 'clear') setStatus(`Cleared ${pluralize(affected)}.`);else if (count === 0) setStatus('No fillable fields found on this page.');
    } catch (error) {
      console.warn(`Could not ${action} fields:`, error);
      setPage({
        count: null,
        host: ''
      });
      setStatus('Hop Filler cannot run on this page. Browser pages and the Chrome Web Store are restricted.');
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    loadSettings().then(setSettings).catch(error => console.warn('Using default settings:', error)).then(() => runAction('count'));
  }, []);
  const updateSettings = async change => {
    const previous = settings;
    const updated = {
      ...settings,
      ...change
    };
    setSettings(updated);
    try {
      await chrome.storage.sync.set({
        settings: updated
      });
      setSettingsError('');
    } catch (error) {
      console.warn('Could not save settings:', error);
      setSettings(previous);
      setSettingsError('Could not save your settings. Try again.');
    }
  };
  const handleTabKeys = event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const next = TABS.find(({
      id
    }) => id !== activeTab).id;
    setActiveTab(next);
    tabRefs.current[next].focus();
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("header", {
    className: "header"
  }, /*#__PURE__*/React.createElement("img", {
    src: "../icons/icon48.png",
    alt: "",
    width: "24",
    height: "24"
  }), /*#__PURE__*/React.createElement("h1", null, "Hop Filler"), /*#__PURE__*/React.createElement("span", {
    className: "version"
  }, "v", chrome.runtime.getManifest().version)), /*#__PURE__*/React.createElement("div", {
    className: "tabs",
    role: "tablist",
    "aria-label": "Sections",
    onKeyDown: handleTabKeys
  }, TABS.map(({
    id,
    label
  }) => /*#__PURE__*/React.createElement("button", {
    key: id,
    id: `tab-${id}`,
    ref: element => {
      tabRefs.current[id] = element;
    },
    role: "tab",
    "aria-selected": activeTab === id,
    "aria-controls": "panel",
    tabIndex: activeTab === id ? 0 : -1,
    onClick: () => setActiveTab(id)
  }, label))), /*#__PURE__*/React.createElement("main", {
    id: "panel",
    role: "tabpanel",
    "aria-labelledby": `tab-${activeTab}`
  }, activeTab === 'fill' ? /*#__PURE__*/React.createElement(FillPanel, {
    page: page,
    status: status,
    busy: busy,
    onAction: action => runAction(action)
  }) : /*#__PURE__*/React.createElement(SettingsPanel, {
    settings: settings,
    onChange: updateSettings,
    error: settingsError
  })));
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));
