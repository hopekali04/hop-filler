
# Form Filler Pro - Chrome Extension

A powerful Chrome extension that automatically fills web forms with realistic test data, designed specifically for developers and QA testers.

![Form Filler Pro Screenshot](./screenshots/popup.png)

## 🚀 Features

- **Smart Field Detection**: Automatically detects form fields and determines appropriate data types
- **Realistic Data Generation**: Uses contextually relevant fake data (names, emails, phones, addresses, etc.)
- **One-Click Filling**: Fill all forms on a page with a single click
- **Keyboard Shortcuts**: Quick access with `Ctrl+Shift+F` (fill) and `Ctrl+Shift+C` (clear)
- **Customizable Settings**: Configure data formats, enable/disable password filling, and more
- **Visual Feedback**: See fields being filled with smooth animations
- **Modern UI**: Clean, responsive popup interface
- **Framework Compatibility**: Works with React, Vue, Angular, and vanilla JavaScript forms

## 📋 Supported Field Types

| Field Type | Example Data |
|------------|-------------|
| **Names** | John Smith, Mary Johnson |
| **Email** | john.smith123@example.com |
| **Phone** | (555) 123-4567 |
| **Password** | SecurePass123! |
| **Dates** | 2023-12-25 |
| **Addresses** | 123 Main Street |
| **Cities** | San Francisco |
| **Zip Codes** | 94105 |
| **Companies** | TechCorp Solutions |
| **URLs** | https://www.example.com |
| **Text Areas** | Lorem ipsum dolor sit amet... |
| **Credit Cards** | 4111111111111234 (test format) |

## 🛠 Installation

### Method 1: Install from Chrome Web Store (Recommended)
*Coming soon - extension is currently in development*

### Method 2: Install as Unpacked Extension (Developer Mode)

1. **Download the Extension**
   ```bash
   git clone https://github.com/hopekalit04/hop-filler.git
   cd hop-filler
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Build the Extension**
   ```bash
   npm run build
   ```

4. **Open Chrome Extensions**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)

5. **Load the Extension**
   - Click "Load unpacked"
   - Select the extension folder
   - The extension should now appear in your extensions list

6. **Pin the Extension**
   - Click the extensions icon in Chrome toolbar
   - Pin "Form Filler Pro" for easy access

## 🎯 Usage

### Quick Start

1. **Navigate to any webpage with forms**
2. **Click the Form Filler Pro icon** in your Chrome toolbar
3. **Click "Fill All Fields"** to automatically populate the form
4. **Use "Clear All Fields"** to empty the form if needed

### Keyboard Shortcuts

- **`Ctrl+Shift+F`** (Windows/Linux) or **`Cmd+Shift+F`** (Mac): Fill all forms
- **`Ctrl+Shift+C`** (Windows/Linux) or **`Cmd+Shift+C`** (Mac): Clear all forms

### Settings Configuration

Access the Settings tab in the popup to customize:

- **Always randomize data**: Generate new data each time
- **Fill password fields**: Enable/disable password field filling
- **Phone format**: Choose US or International format
- **Include special fields**: Fill credit card, URL, and other special fields

## 🏗 Architecture

### File Structure

```
hop-filler/
├── manifest.json              # Extension manifest (Manifest V3)
├── background.js              # Service worker for keyboard shortcuts
├── content.js                # Main form filling logic
├── popup/
│   ├── popup.html            # React-based popup interface
│   ├── popup.jsx             # React component for the popup
│   └── popup.css             # Styles for the popup
├── utils/
│   └── dataGenerator.js      # Fake data generation utilities
├── icons/
│   ├── icon16.png           # Extension icons
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

### Technical Stack

- **Manifest V3**: Latest Chrome extension standard
- **React 18**: Modern UI framework for popup
- **Babel**: For compiling JSX to JavaScript
- **Chrome APIs**: Storage, tabs, and runtime messaging

### Key Components

1. **Content Script** (`content.js`)
   - Runs on all web pages
   - Detects and analyzes form fields
   - Implements smart field type detection
   - Handles form filling and clearing

2. **Background Service Worker** (`background.js`)
   - Manages keyboard shortcuts
   - Handles cross-tab communication
   - Manages extension settings

3. **Popup Interface** (`popup/popup.html`, `popup/popup.jsx`, `popup/popup.css`)
   - React-based user interface
   - Settings management
   - Real-time form field counting

4. **Data Generator** (`utils/dataGenerator.js`)
   - Generates realistic fake data
   - Supports multiple data types
   - Configurable output formats

## 🔧 Development

### Prerequisites

- Chrome browser (latest version)
- Node.js and npm
- Basic knowledge of JavaScript
- Text editor or IDE

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/hopekalit04/hop-filler.git
   cd hop-filler
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Load in Chrome**
   - Open `chrome://extensions/`
   - Enable Developer mode
   - Click "Load unpacked" and select the project folder

5. **Make changes**
   - Edit the source files (e.g., `popup/popup.jsx`)
   - Run `npm run build` again to see your changes
   - Reload the extension in Chrome to see changes

### Building for Production

To build the extension for production, simply run the build command:

```bash
npm run build
```

This will generate the necessary `popup.js` file. After building, you can package the extension for distribution.

### Adding New Field Types

To add support for new field types:

1. **Update `detectFieldType()` in `content.js`**
   ```javascript
   if (allText.includes('yourfieldtype')) {
     return 'yourFieldType';
   }
   ```

2. **Add data generator in `dataGenerator.js`**
   ```javascript
   generateYourFieldType() {
     // Your data generation logic
     return 'generated data';
   }
   ```

3. **Update `generateDataForField()` in `content.js`**
   ```javascript
   case 'yourFieldType':
     return this.dataGenerator.generateYourFieldType();
   ```

## 🧪 Testing

### Manual Testing Checklist

- [ ] Extension loads without errors
- [ ] Form fields are detected correctly
- [ ] Data is generated appropriately for each field type
- [ ] Keyboard shortcuts work
- [ ] Settings are saved and loaded
- [ ] Works on various websites (GitHub, Google Forms, etc.)
- [ ] Compatible with different frameworks (React, Vue, Angular)

### Test Websites

Good websites to test the extension:

- GitHub sign-up form
- Google Forms
- Contact forms on various websites
- E-commerce checkout forms
- Job application forms

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### Development Guidelines

1. Follow the existing code style
2. Add comments for complex logic
3. Test your changes thoroughly
4. Update documentation if needed

### Feature Requests

Have an idea for a new feature? Please open an issue with:

- Clear description of the feature
- Use case examples
- Any implementation ideas

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🐛 Troubleshooting

### Common Issues

**Extension doesn't appear in toolbar**
- Make sure you've pinned the extension
- Check if the extension is enabled in `chrome://extensions/`

**Forms aren't being filled**
- Refresh the page and try again
- Check if the page has any form fields
- Some sites may have custom form implementations

**Keyboard shortcuts don't work**
- Make sure Chrome is the active window
- Check if shortcuts conflict with other extensions
- Try clicking on the page first to ensure it has focus

**Settings aren't saving**
- Check if Chrome has storage permissions
- Try disabling and re-enabling the extension

### Getting Help

If you encounter issues:

1. Check the [Issues](https://github.com/hopekalit04/hop-filler/issues) page
2. Open a new issue with:
   - Chrome version
   - Extension version  
   - Steps to reproduce
   - Screenshots if applicable

## 🎯 Roadmap

Future enhancements planned:

- [ ] **Custom Data Templates**: Create and save custom data sets
- [ ] **Import/Export Settings**: Share configurations between devices  
- [ ] **Form Pattern Learning**: Learn from user corrections
- [ ] **Multi-language Support**: Generate data in different languages
- [ ] **Integration APIs**: Connect with testing frameworks
- [ ] **Advanced Field Detection**: Machine learning-based field recognition
- [ ] **Form Screenshots**: Capture filled forms for documentation
- [ ] **Team Collaboration**: Share test data templates with team members

---

**Made with ❤️ for developers who hate filling forms manually**
