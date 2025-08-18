const {
  useState,
  useEffect
} = React;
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
        setSettings(prev => ({
          ...prev,
          ...result.settings
        }));
      }
    } catch (error) {
      console.log('Using default settings');
    }
  };
  const saveSettings = async newSettings => {
    try {
      await chrome.storage.sync.set({
        settings: newSettings
      });
      setSettings(newSettings);
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };
  const getFormCount = async () => {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'GET_FORM_COUNT'
      });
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
      await chrome.runtime.sendMessage({
        action: 'CLEAR_FORMS_FROM_POPUP'
      });
      setTimeout(() => {
        setIsLoading(false);
        getFormCount();
      }, 500);
    } catch (error) {
      console.error('Failed to clear forms:', error);
      setIsLoading(false);
    }
  };
  const ActionButton = ({
    onClick,
    disabled,
    children,
    variant = 'primary',
    className = ''
  }) => {
    const baseClasses = `action-button ${variant}`;
    return /*#__PURE__*/React.createElement("button", {
      onClick: onClick,
      disabled: disabled,
      className: `${baseClasses} ${className}`
    }, children);
  };
  const SettingsPanel = () => /*#__PURE__*/React.createElement("div", {
    className: "settings-panel"
  }, /*#__PURE__*/React.createElement("div", {
    className: "setting-item"
  }, /*#__PURE__*/React.createElement("label", {
    className: "setting-label"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: settings.alwaysRandomize,
    onChange: e => saveSettings({
      ...settings,
      alwaysRandomize: e.target.checked
    })
  }), /*#__PURE__*/React.createElement("span", null, "Always randomize data"))), /*#__PURE__*/React.createElement("div", {
    className: "setting-item"
  }, /*#__PURE__*/React.createElement("label", {
    className: "setting-label"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: settings.fillPasswords,
    onChange: e => saveSettings({
      ...settings,
      fillPasswords: e.target.checked
    })
  }), /*#__PURE__*/React.createElement("span", null, "Fill password fields"))), /*#__PURE__*/React.createElement("div", {
    className: "setting-item"
  }, /*#__PURE__*/React.createElement("label", {
    className: "setting-label"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: settings.includeSpecialFields,
    onChange: e => saveSettings({
      ...settings,
      includeSpecialFields: e.target.checked
    })
  }), /*#__PURE__*/React.createElement("span", null, "Include special fields"))), /*#__PURE__*/React.createElement("div", {
    className: "setting-item"
  }, /*#__PURE__*/React.createElement("label", {
    className: "setting-label-block"
  }, "Phone Format"), /*#__PURE__*/React.createElement("select", {
    value: settings.phoneFormat,
    onChange: e => saveSettings({
      ...settings,
      phoneFormat: e.target.value
    })
  }, /*#__PURE__*/React.createElement("option", {
    value: "US"
  }, "US Format"), /*#__PURE__*/React.createElement("option", {
    value: "INTERNATIONAL"
  }, "International"))));
  return /*#__PURE__*/React.createElement("div", {
    className: "app-container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "main-content"
  }, /*#__PURE__*/React.createElement("div", {
    className: "header"
  }, /*#__PURE__*/React.createElement("div", {
    className: "header-icon"
  }, "\uD83D\uDCDD"), /*#__PURE__*/React.createElement("h1", {
    className: "header-title"
  }, "Form Filler Pro"), /*#__PURE__*/React.createElement("p", {
    className: "header-subtitle"
  }, "Smart form testing made easy")), /*#__PURE__*/React.createElement("div", {
    className: "tabs"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setActiveTab('main'),
    className: `tab-button ${activeTab === 'main' ? 'active' : ''}`
  }, "Fill Forms"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setActiveTab('settings'),
    className: `tab-button ${activeTab === 'settings' ? 'active' : ''}`
  }, "Settings")), activeTab === 'main' ? /*#__PURE__*/React.createElement("div", {
    className: "main-panel"
  }, /*#__PURE__*/React.createElement("div", {
    className: "form-count-display"
  }, /*#__PURE__*/React.createElement("div", {
    className: "form-count-number"
  }, formCount), /*#__PURE__*/React.createElement("div", {
    className: "form-count-text"
  }, formCount === 1 ? 'Form field detected' : 'Form fields detected')), /*#__PURE__*/React.createElement("div", {
    className: "action-buttons"
  }, /*#__PURE__*/React.createElement(ActionButton, {
    onClick: handleFillForms,
    disabled: isLoading || formCount === 0
  }, isLoading ? /*#__PURE__*/React.createElement("div", {
    className: "button-content"
  }, /*#__PURE__*/React.createElement("div", {
    className: "spinner"
  }, "\u2728"), /*#__PURE__*/React.createElement("span", null, "Filling forms...")) : /*#__PURE__*/React.createElement("div", {
    className: "button-content"
  }, /*#__PURE__*/React.createElement("span", null, "\uD83D\uDE80"), /*#__PURE__*/React.createElement("span", null, "Fill All Fields"))), /*#__PURE__*/React.createElement(ActionButton, {
    onClick: handleClearForms,
    disabled: isLoading || formCount === 0,
    variant: "danger"
  }, /*#__PURE__*/React.createElement("div", {
    className: "button-content"
  }, /*#__PURE__*/React.createElement("span", null, "\uD83D\uDDD1\uFE0F"), /*#__PURE__*/React.createElement("span", null, "Clear All Fields"))), /*#__PURE__*/React.createElement(ActionButton, {
    onClick: getFormCount,
    disabled: isLoading,
    variant: "secondary"
  }, /*#__PURE__*/React.createElement("div", {
    className: "button-content"
  }, /*#__PURE__*/React.createElement("span", null, "\uD83D\uDD0D"), /*#__PURE__*/React.createElement("span", null, "Refresh Count")))), /*#__PURE__*/React.createElement("div", {
    className: "shortcuts-info"
  }, /*#__PURE__*/React.createElement("div", {
    className: "shortcuts-title"
  }, "Keyboard Shortcuts:"), /*#__PURE__*/React.createElement("div", {
    className: "shortcuts-list"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("kbd", null, "Ctrl+Shift+F"), " Fill forms"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("kbd", null, "Ctrl+Shift+C"), " Clear forms")))) : /*#__PURE__*/React.createElement("div", {
    className: "settings-container"
  }, /*#__PURE__*/React.createElement(SettingsPanel, null)), /*#__PURE__*/React.createElement("div", {
    className: "footer"
  }, /*#__PURE__*/React.createElement("div", null, "Made for developers, by developers"), /*#__PURE__*/React.createElement("div", {
    className: "version"
  }, "v1.0.0"))));
}
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(/*#__PURE__*/React.createElement(App, null));
