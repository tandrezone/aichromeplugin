// Background script to handle AI processing
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'processAIRequest') {
        // Process the AI request with context
        processAIRequest(message.text, message.context)
            .then(result => {
                sendResponse({ success: true, result: result });
            })
            .catch(error => {
                console.error('AI processing error:', error);
                sendResponse({ success: false, error: error.message });
            });

        // Return true to indicate we'll send a response asynchronously
        return true;
    }
});

// Function to process AI request using OpenAI API
async function processAIRequest(question, context) {
    try {
        // Get API key from storage
        const result = await chrome.storage.local.get(['openaiApiKey']);
        const apiKey = result.openaiApiKey;

        if (!apiKey) {
            return 'Please set your OpenAI API key first. Go to the extension options or add it to storage.';
        }

        // Build contextual system message
        const systemMessage = buildContextualSystemMessage(context);
        const userMessage = buildContextualUserMessage(question, context);

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: systemMessage
                    },
                    {
                        role: 'user',
                        content: userMessage
                    }
                ],
                max_tokens: 500,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`API Error: ${errorData.error?.message || response.statusText}`);
        }

        const data = await response.json();

        if (data.choices && data.choices.length > 0) {
            return data.choices[0].message.content.trim();
        } else {
            throw new Error('No response from OpenAI API');
        }

    } catch (error) {
        console.error('OpenAI API Error:', error);

        // Provide helpful error messages
        if (error.message.includes('401')) {
            return 'Invalid API key. Please check your OpenAI API key.';
        } else if (error.message.includes('429')) {
            return 'Rate limit exceeded. Please try again later.';
        } else if (error.message.includes('insufficient_quota')) {
            return 'OpenAI quota exceeded. Please check your billing.';
        } else {
            return `Error: ${error.message}`;
        }
    }
}

// Function to build contextual system message based on page context
function buildContextualSystemMessage(context) {
    let systemMessage = 'You are a helpful AI writing assistant. ';

    if (!context) {
        return systemMessage + 'Provide concise and accurate responses.';
    }

    // Add context-specific instructions based on page type
    if (context.pageContext?.pageType) {
        switch (context.pageContext.pageType) {
            case 'contact_form':
                systemMessage += 'You are helping the user write a contact form message. Provide professional, clear, and concise text appropriate for contacting a business or organization.';
                break;
            case 'review_form':
                systemMessage += 'You are helping the user write a review. Provide balanced, honest, and helpful review content that would be useful to other customers.';
                break;
            case 'comment_section':
                systemMessage += 'You are helping the user write a comment. Provide thoughtful, respectful, and engaging comment text appropriate for online discussion.';
                break;
            case 'profile_form':
                systemMessage += 'You are helping the user write profile information. Provide professional and appropriate content for a user profile or bio.';
                break;
            case 'search':
                systemMessage += 'You are helping the user formulate a search query. Provide clear, specific search terms that will help find relevant results.';
                break;
            case 'checkout_form':
                systemMessage += 'You are helping the user with checkout information. Provide accurate and appropriate text for order notes or delivery instructions.';
                break;
            default:
                systemMessage += 'Analyze the context and provide appropriate content for the specific form field or input the user is working with.';
        }
    } else {
        systemMessage += 'Analyze the context and provide appropriate content for the specific form field or input the user is working with.';
    }

    // Add input-specific guidance
    if (context.inputContext) {
        const inputType = context.inputContext.type;
        const labels = context.inputContext.labels;

        if (labels && labels.length > 0) {
            systemMessage += ` The input field is labeled: "${labels.join(', ')}". Tailor your response to fit this specific field.`;
        }

        if (inputType === 'email') {
            systemMessage += ' This is an email field, so provide email-appropriate content.';
        } else if (inputType === 'password') {
            systemMessage += ' This is a password field. If asked to generate a password, create a strong, secure password.';
        } else if (inputType === 'search') {
            systemMessage += ' This is a search field. Help formulate effective search queries.';
        }

        if (context.inputContext.placeholder) {
            systemMessage += ` The field placeholder is: "${context.inputContext.placeholder}".`;
        }
    }

    systemMessage += ' Keep responses concise and directly relevant to the context. Do not include unnecessary explanations unless specifically requested.';

    return systemMessage;
}

// Function to build contextual user message
function buildContextualUserMessage(question, context) {
    let message = question;

    if (!context) {
        return message;
    }

    // Add relevant context information
    const contextInfo = [];

    if (context.title) {
        contextInfo.push(`Page title: "${context.title}"`);
    }

    if (context.pageContext?.pageType) {
        contextInfo.push(`Page type: ${context.pageContext.pageType.replace('_', ' ')}`);
    }

    if (context.inputContext?.labels && context.inputContext.labels.length > 0) {
        contextInfo.push(`Input field labeled: "${context.inputContext.labels.join(', ')}"`);
    }

    if (context.inputContext?.placeholder) {
        contextInfo.push(`Field placeholder: "${context.inputContext.placeholder}"`);
    }

    if (context.pageContext?.headings && context.pageContext.headings.length > 0) {
        contextInfo.push(`Page headings: ${context.pageContext.headings.join(', ')}`);
    }

    if (context.inputContext?.nearbyText && context.inputContext.nearbyText.length > 0) {
        contextInfo.push(`Nearby context: ${context.inputContext.nearbyText.join(' | ')}`);
    }

    if (contextInfo.length > 0) {
        message += `\n\nContext: ${contextInfo.join(' | ')}`;
    }

    return message;
}

// Keep service worker alive
chrome.runtime.onStartup.addListener(() => {
    console.log('AI Chrome Plugin background script started');
});

chrome.runtime.onInstalled.addListener(() => {
    console.log('AI Chrome Plugin installed');
});