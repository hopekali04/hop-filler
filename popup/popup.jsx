const { useState, useEffect, useRef } = React;

const TABS = [
  { id: 'fill', label: 'Fill' },
  { id: 'settings', label: 'Settings' }
];

const TOGGLES = [
  {
    key: 'alwaysRandomize',
    label: 'Randomize data',
    hint: 'Use new values on every fill. Turn off to repeat the same values.'
  },
  {
    key: 'fillPasswords',
    label: 'Fill password fields',
    hint: 'Every password field on the page gets the same value.'
  },
  {
    key: 'includeSpecialFields',
    label: 'Fill payment and URL fields',
    hint: 'Uses a test card number that cannot be charged.'
  }
];

const pluralize = (count) => `${count} ${count === 1 ? 'field' : 'fields'}`;

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

function getHost(url) {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
}

function FillPanel({ page, status, busy, onAction }) {
  const [shortcuts, setShortcuts] = useState([]);

  useEffect(() => {
    chrome.commands.getAll().then((commands) => setShortcuts([
      { label: 'Fill fields', name: 'fill-forms' },
      { label: 'Clear fields', name: 'clear-forms' }
    ].map(({ label, name }) => ({
      label,
      keys: commands.find((command) => command.name === name)?.shortcut
    }))));
  }, []);

  const disabled = busy || !page.count;

  return (
    <React.Fragment>
      <section className="summary">
        <div>
          <p className="summary-count">{page.count ?? '–'}</p>
          <p className="summary-label">
            {page.count === 1 ? 'fillable field' : 'fillable fields'}
            {page.host && <span className="summary-host" title={page.host}> on {page.host}</span>}
          </p>
        </div>
        <button className="link-button" onClick={() => onAction('count')} disabled={busy}>Rescan</button>
      </section>

      <div className="actions">
        <button className="button button-primary" onClick={() => onAction('fill')} disabled={disabled}>
          Fill all fields
        </button>
        <button className="button" onClick={() => onAction('clear')} disabled={disabled}>
          Clear all fields
        </button>
      </div>

      <p className="status" role="status">{status}</p>

      <section className="shortcuts">
        <div className="section-header">
          <h2>Keyboard shortcuts</h2>
          <button
            className="link-button"
            onClick={() => chrome.tabs.create({ url: 'chrome://extensions/shortcuts' })}
          >
            Edit
          </button>
        </div>
        <dl>
          {shortcuts.map(({ label, keys }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{keys ? <kbd>{keys}</kbd> : 'Not set'}</dd>
            </div>
          ))}
        </dl>
      </section>
    </React.Fragment>
  );
}

function SettingsPanel({ settings, onChange, error }) {
  return (
    <div className="settings">
      {TOGGLES.map(({ key, label, hint }) => (
        <label className="setting" key={key}>
          <span>
            <span className="setting-label">{label}</span>
            <span className="setting-hint" id={`${key}-hint`}>{hint}</span>
          </span>
          <input
            type="checkbox"
            role="switch"
            className="switch"
            aria-label={label}
            aria-describedby={`${key}-hint`}
            checked={settings[key]}
            onChange={(event) => onChange({ [key]: event.target.checked })}
          />
        </label>
      ))}
      <label className="setting">
        <span className="setting-label">Phone format</span>
        <select
          value={settings.phoneFormat}
          onChange={(event) => onChange({ phoneFormat: event.target.value })}
        >
          <option value="US">(212) 555-0123</option>
          <option value="INTERNATIONAL">+12125550123</option>
        </select>
      </label>
      <p className="status" role="status">{error}</p>
    </div>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState('fill');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [settingsError, setSettingsError] = useState('');
  const [page, setPage] = useState({ count: null, host: '' });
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
      setPage({ count, host: getHost(tab.url) });
      if (action === 'fill') setStatus(`Filled ${pluralize(affected)}.`);
      else if (action === 'clear') setStatus(`Cleared ${pluralize(affected)}.`);
      else if (count === 0) setStatus('No fillable fields found on this page.');
    } catch (error) {
      console.warn(`Could not ${action} fields:`, error);
      setPage({ count: null, host: '' });
      setStatus('Hop Filler cannot run on this page. Browser pages and the Chrome Web Store are restricted.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    loadSettings()
      .then(setSettings)
      .catch((error) => console.warn('Using default settings:', error))
      .then(() => runAction('count'));
  }, []);

  const updateSettings = async (change) => {
    const previous = settings;
    const updated = { ...settings, ...change };
    setSettings(updated);
    try {
      await chrome.storage.sync.set({ settings: updated });
      setSettingsError('');
    } catch (error) {
      console.warn('Could not save settings:', error);
      setSettings(previous);
      setSettingsError('Could not save your settings. Try again.');
    }
  };

  const handleTabKeys = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const next = TABS.find(({ id }) => id !== activeTab).id;
    setActiveTab(next);
    tabRefs.current[next].focus();
  };

  return (
    <React.Fragment>
      <header className="header">
        <img src="../icons/icon48.png" alt="" width="24" height="24" />
        <h1>Hop Filler</h1>
        <span className="version">v{chrome.runtime.getManifest().version}</span>
      </header>

      <div className="tabs" role="tablist" aria-label="Sections" onKeyDown={handleTabKeys}>
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            id={`tab-${id}`}
            ref={(element) => { tabRefs.current[id] = element; }}
            role="tab"
            aria-selected={activeTab === id}
            aria-controls="panel"
            tabIndex={activeTab === id ? 0 : -1}
            onClick={() => setActiveTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <main id="panel" role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
        {activeTab === 'fill'
          ? <FillPanel page={page} status={status} busy={busy} onAction={(action) => runAction(action)} />
          : <SettingsPanel settings={settings} onChange={updateSettings} error={settingsError} />}
      </main>
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
