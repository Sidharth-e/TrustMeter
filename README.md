# TrustMeter Browser Extension

A browser extension that analyzes website safety and security, providing real-time security assessments and trust indicators for any webpage you visit.

## Features

- 🔒 **Website Security Analysis**: Comprehensive security assessment of any webpage
- 🚨 **Real-time Safety Detection**: Identifies potential security threats and suspicious elements
- 🍪 **Cookie Analysis**: Examines cookie usage and security implications
- 📝 **Form Security**: Detects suspicious forms asking for sensitive information
- ⚠️ **Mixed Content Detection**: Identifies insecure HTTP resources on HTTPS pages
- 🔍 **Script Analysis**: Scans for potentially malicious scripts and code patterns
- 📊 **Security Scoring**: Provides heuristic-based security scores
- 🎯 **Dynamic UI**: Clean, floating interface that appears on any webpage
- 🖱️ **Easy Access**: Click extension icon to analyze current page instantly

## File Structure

```
TrustMeter/
├── manifest.json          # Extension configuration
├── background.js          # Service worker for security analysis
├── content.js            # UI creation and page interaction
├── styles.css            # Extension styling
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # This file
```

## Installation

### For Chrome/Edge/Brave:

1. **Download or Clone** this repository to your local machine
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** by toggling the switch in the top right
4. **Click "Load unpacked"** and select the TrustMeter folder
5. **Pin the extension** to your toolbar for easy access

### For Firefox:

1. **Download or Clone** this repository to your local machine
2. **Open Firefox** and navigate to `about:debugging`
3. **Click "This Firefox"** in the left sidebar
4. **Click "Load Temporary Add-on"** and select the `manifest.json` file
5. **Note**: Firefox requires the extension to be reloaded after browser restart

## Usage

1. **Navigate** to any website you want to analyze
2. **Click the TrustMeter extension icon** in your browser toolbar
3. **Click "Analyze"** to start the security assessment
4. **Review the results** including:
   - Security score and safety assessment
   - Cookie analysis
   - Form security evaluation
   - Mixed content detection
   - Suspicious script identification
   - Detailed security notes
5. **Close the extension** using the × button when done

## How It Works

### Background Script (`background.js`)
- Runs as a service worker
- Handles extension icon clicks
- Executes security analysis in the page context
- Manages communication between extension and content scripts

### Content Script (`content.js`)
- Creates a floating security analysis panel
- Handles user interactions and displays results
- Receives and presents security analysis data
- Provides real-time security status updates

### Security Analysis Features
The extension performs comprehensive security checks including:

- **Cookie Security**: Analyzes cookie usage and security implications
- **Form Analysis**: Identifies forms requesting sensitive information
- **Mixed Content**: Detects insecure HTTP resources on secure pages
- **Script Scanning**: Identifies potentially malicious code patterns
- **Redirect Analysis**: Checks for suspicious redirect chains
- **Heuristic Scoring**: Provides overall security assessment

## Security Features

- **Content Security Policy**: Follows CSP best practices
- **Minimal Permissions**: Only requests necessary permissions for analysis
- **Isolated Context**: Runs in isolated extension context
- **No External Scripts**: All code is self-contained
- **Real-time Analysis**: Provides immediate security insights

## Browser Compatibility

- ✅ Chrome 88+
- ✅ Edge 88+
- ✅ Brave 1.20+
- ✅ Firefox 109+ (with limitations)

## Development

### Prerequisites
- Modern web browser
- Basic knowledge of JavaScript, CSS, and browser extensions

### Local Development
1. Make changes to the source files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the TrustMeter extension
4. Test your changes on any website

### Debugging
- Use browser DevTools to debug content scripts
- Check the background script console in the extensions page
- Use `console.log()` statements for debugging

## Customization

### Modifying Security Analysis
Update the `runAnalysisInPage()` function in `background.js` to:
- Add new security checks
- Modify scoring algorithms
- Include additional security metrics
- Customize analysis parameters

### UI Customization
Modify `content.js` to:
- Change the panel appearance
- Add new UI elements
- Modify the layout and styling
- Include additional information displays

## Troubleshooting

### Extension Not Loading
- Ensure Developer Mode is enabled
- Check for syntax errors in console
- Verify all files are present in the directory

### Analysis Not Working
- Check if content script is injected (DevTools Console)
- Verify background script is running
- Check for JavaScript errors in extension console

### Permission Issues
- Ensure the extension has necessary permissions
- Check if the website allows content scripts
- Try refreshing the page

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on various websites
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

If you encounter any issues or have questions:
1. Check the troubleshooting section above
2. Review browser console for error messages
3. Ensure all files are properly loaded
4. Test on different websites

---

**Note**: This extension provides security analysis based on heuristics and pattern recognition. While it can identify many common security issues, it should not be considered a complete security solution. Always use additional security tools and practices for comprehensive protection.
