# AI Chrome Plugin

A Chrome extension that provides an AI-powered interface directly in your browser.

## Features

- Direct AI interaction in any text input field
- Context-aware responses based on the webpage and input field
- Simple `/ai your_question` command syntax
- Instant response display in the same input
- Works on any website with text inputs
- Automatically adapts to form types (contact forms, reviews, comments, etc.)
- Easy to integrate with AI APIs

## Installation

1. Clone this repository or download the ZIP file
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" by toggling the switch in the top right corner
4. Click "Load unpacked" button
5. Select the directory containing this extension
6. The AI Chrome Plugin icon should appear in your Chrome toolbar

## Setup

1. **Get an OpenAI API Key:**
   - Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
   - Create an account or sign in
   - Create a new API key
   - Copy the key (starts with `sk-`)

2. **Configure the Extension:**
   - Right-click the AI Chrome Plugin icon in your toolbar
   - Select "Options" 
   - Paste your OpenAI API key
   - Click "Save API Key"

3. **You're ready to use the extension!**

## Usage

### Quick AI Command
1. On any webpage, click in any text input field (text boxes, search bars, comment fields, etc.)
2. Type `/ai` followed by a space and your question
3. Press Enter
4. The AI will process your request and display the response directly in the same input field

**Examples:**
- In a search box: `/ai What is the weather like today?` + Enter
- In a comment field: `/ai Summarize this article` + Enter  
- In a contact form: `/ai Write a professional inquiry about pricing` + Enter
- In a review field: `/ai Write a positive review for this restaurant` + Enter
- In any text input: `/ai Help me write an email` + Enter

The AI will automatically understand the context and provide appropriate responses for each type of field!

## Customization

### AI Model Configuration

The extension is configured to use OpenAI's GPT-3.5-turbo model. You can customize this in `background.js`:

```javascript
// In the processAIRequest function, modify these settings:
{
    model: 'gpt-3.5-turbo',        // Change to 'gpt-4' for better responses
    max_tokens: 500,               // Increase for longer responses
    temperature: 0.7               // Adjust creativity (0.0-1.0)
}
```

### Using Other AI Services

To use a different AI service (Anthropic, etc.), replace the `processAIRequest` function in `background.js` with your preferred API.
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
- `<all_urls>`: To detect `/ai` commands in text inputs on any website

## Troubleshooting

### The `/ai` command isn't working
1. Make sure you're typing in a text input field (text boxes, search bars, comment fields)
2. Ensure you're using the exact format: `/ai your question here`
3. Press Enter after typing your command
4. Check that the extension is enabled in Chrome extensions settings
5. Try refreshing the webpage and trying again

### Response not appearing in the input field
1. Make sure you waited for the processing to complete (there's a 1.5 second delay)
2. Check that the input field isn't being modified by the website's JavaScript
3. Try the command on a simpler webpage like a basic HTML form

### Content not being detected
1. Some websites may prevent content scripts from running
2. Try the command on a different website
3. Check the browser console for any error messages
4. Ensure the extension has proper permissions enabled

## Development

To modify the extension:
1. Make your changes to the files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the AI Chrome Plugin card
4. Test your changes

## License

This project is open source and available for modification and distribution.
