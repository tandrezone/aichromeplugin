# AI Chrome Plugin

A Chrome extension that provides an AI-powered interface directly in your browser.

## Features

- Clean and modern user interface
- Simple question-answer interaction
- Local storage for conversation history
- Easy to integrate with AI APIs

## Installation

1. Clone this repository or download the ZIP file
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" by toggling the switch in the top right corner
4. Click "Load unpacked" button
5. Select the directory containing this extension
6. The AI Chrome Plugin icon should appear in your Chrome toolbar

## Usage

1. Click the AI Chrome Plugin icon in your Chrome toolbar
2. Type your question in the text area
3. Click "Ask AI" or press Enter
4. View the AI response in the response section

## Customization

### Connecting to an AI API

The extension currently uses a demo/placeholder response. To connect to a real AI service:

1. Open `popup.js`
2. Locate the `simulateAIResponse` function
3. Replace it with an actual API call to your preferred AI service (OpenAI, Anthropic, etc.)
4. Add your API key securely (consider using Chrome storage or environment variables)
5. Update the `manifest.json` to include any additional permissions needed for API calls

Example API integration structure:
```javascript
async function callAIAPI(question) {
  const response = await fetch('YOUR_API_ENDPOINT', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer YOUR_API_KEY'
    },
    body: JSON.stringify({ prompt: question })
  });
  return await response.json();
}
```

**Security Note:** Never commit API keys to version control. Use secure storage methods.

## File Structure

```
aichromeplugin/
├── manifest.json      # Extension configuration
├── popup.html         # Main UI structure
├── popup.css          # Styling
├── popup.js           # Functionality and logic
├── icons/             # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md          # This file
```

## Permissions

The extension requests the following permissions:
- `activeTab`: To interact with the current browser tab
- `storage`: To save conversation history locally

## Development

To modify the extension:
1. Make your changes to the files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the AI Chrome Plugin card
4. Test your changes

## License

This project is open source and available for modification and distribution.
