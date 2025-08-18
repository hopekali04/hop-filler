const { useState, useEffect } = React;

function App() {
  const [formCount, setFormCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState({
    alwaysRandomize: true,
    fillPasswords: true,
    phoneFormat: 'US',
    includeSpecialFields: true
  });
  const [activeTab, setActiveTab] = useState('main');

  useEffect(() => {
    loadSettings();
    getFormCount();
  }, []);

  const loadSettings = async () => {
    try {
      const result = await chrome.storage.sync.get(['settings']);
      if (result.settings) {
        setSettings(prev => ({ ...prev, ...result.settings }));
      }
    } catch (error) {
      console.log('Using default settings');
    }
  };

  const saveSettings = async (newSettings) => {
    try {
      await chrome.storage.sync.set({ settings: newSettings });
      setSettings(newSettings);
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const getFormCount = async () => {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'GET_FORM_COUNT' });
      setFormCount(response?.count || 0);
    } catch (error) {
      console.log('Could not get form count');
    }
  };

  const handleFillForms = async () => {
    setIsLoading(true);
    try {
      await chrome.runtime.sendMessage({ 
        action: 'FILL_FORMS_FROM_POPUP',
        settings: settings
      });
      setTimeout(() => {
        setIsLoading(false);
        getFormCount();
      }, 1000);
    } catch (error) {
      console.error('Failed to fill forms:', error);
      setIsLoading(false);
    }
  };

  const handleClearForms = async () => {
    setIsLoading(true);
    try {
      await chrome.runtime.sendMessage({ action: 'CLEAR_FORMS_FROM_POPUP' });
      setTimeout(() => {
        setIsLoading(false);
        getFormCount();
      }, 500);
    } catch (error) {
      console.error('Failed to clear forms:', error);
      setIsLoading(false);
    }
  };

  const ActionButton = ({ onClick, disabled, children, variant = 'primary', className = '' }) => {
    const baseClasses = `action-button ${variant}`;
    
    return (
      <button
        onClick={onClick}
        disabled={disabled}
        className={`${baseClasses} ${className}`}
      >
        {children}
      </button>
    );
  };

  const SettingsPanel = () => (
    <div className="settings-panel">
      <div className="setting-item">
        <label className="setting-label">
          <input
            type="checkbox"
            checked={settings.alwaysRandomize}
            onChange={(e) => saveSettings({ ...settings, alwaysRandomize: e.target.checked })}
          />
          <span>Always randomize data</span>
        </label>
      </div>
      
      <div className="setting-item">
        <label className="setting-label">
          <input
            type="checkbox"
            checked={settings.fillPasswords}
            onChange={(e) => saveSettings({ ...settings, fillPasswords: e.target.checked })}
          />
          <span>Fill password fields</span>
        </label>
      </div>
      
      <div className="setting-item">
        <label className="setting-label">
          <input
            type="checkbox"
            checked={settings.includeSpecialFields}
            onChange={(e) => saveSettings({ ...settings, includeSpecialFields: e.target.checked })}
          />
          <span>Include special fields</span>
        </label>
      </div>
      
      <div className="setting-item">
        <label className="setting-label-block">Phone Format</label>
        <select
          value={settings.phoneFormat}
          onChange={(e) => saveSettings({ ...settings, phoneFormat: e.target.value })}
        >
          <option value="US">US Format</option>
          <option value="INTERNATIONAL">International</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="app-container">
      <div className="main-content">
        {/* Header */}
        <div className="header">
          <div className="header-icon">📝</div>
          <h1 className="header-title">Form Filler Pro</h1>
          <p className="header-subtitle">Smart form testing made easy</p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="tabs">
          <button
            onClick={() => setActiveTab('main')}
            className={`tab-button ${activeTab === 'main' ? 'active' : ''}`}>
            Fill Forms
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`tab-button ${activeTab === 'settings' ? 'active' : ''}`}>
            Settings
          </button>
        </div>
        
        {activeTab === 'main' ? (
          <div className="main-panel">
            {/* Form Count Display */}
            <div className="form-count-display">
              <div className="form-count-number">{formCount}</div>
              <div className="form-count-text">
                {formCount === 1 ? 'Form field detected' : 'Form fields detected'}
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="action-buttons">
              <ActionButton
                onClick={handleFillForms}
                disabled={isLoading || formCount === 0}
              >
                {isLoading ? (
                  <div className="button-content">
                    <div className="spinner">✨</div>
                    <span>Filling forms...</span>
                  </div>
                ) : (
                  <div className="button-content">
                    <span>🚀</span>
                    <span>Fill All Fields</span>
                  </div>
                )}
              </ActionButton>
              
              <ActionButton
                onClick={handleClearForms}
                disabled={isLoading || formCount === 0}
                variant="danger"
              >
                <div className="button-content">
                  <span>🗑️</span>
                  <span>Clear All Fields</span>
                </div>
              </ActionButton>
              
              <ActionButton
                onClick={getFormCount}
                disabled={isLoading}
                variant="secondary"
              >
                <div className="button-content">
                  <span>🔍</span>
                  <span>Refresh Count</span>
                </div>
              </ActionButton>
            </div>
            
            {/* Keyboard Shortcuts Info */}
            <div className="shortcuts-info">
              <div className="shortcuts-title">Keyboard Shortcuts:</div>
              <div className="shortcuts-list">
                <div><kbd>Ctrl+Shift+F</kbd> Fill forms</div>
                <div><kbd>Ctrl+Shift+C</kbd> Clear forms</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="settings-container">
            <SettingsPanel />
          </div>
        )}
        
        {/* Footer */}
        <div className="footer">
          <div>Made for developers, by developers</div>
          <div className="version">v1.0.0</div>
        </div>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);