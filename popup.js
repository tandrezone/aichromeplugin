document.addEventListener('DOMContentLoaded', function () {
  const userInput = document.getElementById('userInput');
  const submitBtn = document.getElementById('submitBtn');
  const responseDiv = document.getElementById('response');

  // Check for pending AI text from content script
  checkForPendingAIText();

  // Load saved history if any
  loadHistory();

  submitBtn.addEventListener('click', handleSubmit);

  // Allow Enter key to submit (Ctrl/Cmd+Enter for new line)
  userInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      handleSubmit();
    }
  });

  async function handleSubmit() {
    const question = userInput.value.trim();

    if (!question) {
      responseDiv.textContent = 'Please enter a question.';
      responseDiv.className = 'response-box error';
      return;
    }

    // Disable button and show loading state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing...';
    responseDiv.textContent = 'Thinking...';
    responseDiv.className = 'response-box loading';

    try {
      // Simulate AI response (replace with actual API call)
      const response = await simulateAIResponse(question);

      // Display response
      responseDiv.textContent = response;
      responseDiv.className = 'response-box';

      // Save to history
      saveToHistory(question, response);

    } catch (error) {
      responseDiv.textContent = 'Error: ' + error.message;
      responseDiv.className = 'response-box error';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Ask AI';
    }
  }

  // Simulate AI response (replace this with actual API call to your AI service)
  async function simulateAIResponse(question) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const responses = {
          default: `I received your question: "${question}"\n\nThis is a demo response. To connect to a real AI service, you'll need to:\n\n1. Sign up for an AI API service (OpenAI, Anthropic, etc.)\n2. Get an API key\n3. Update the popup.js file to make actual API calls\n4. Add your API key securely (never commit it to the repo)\n\nFor now, I'm just a placeholder!`
        };

        // Check for common questions
        if (question.toLowerCase().includes('hello') || question.toLowerCase().includes('hi')) {
          resolve('Hello! How can I assist you today?');
        } else if (question.toLowerCase().includes('help')) {
          resolve('I\'m here to help! Ask me anything and I\'ll do my best to assist you. Note: This is currently a demo version.');
        } else {
          resolve(responses.default);
        }
      }, 1000);
    });
  }

  function saveToHistory(question, response) {
    // Check if chrome.storage is available (extension context)
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['history'], function (result) {
        const history = result.history || [];
        history.unshift({
          question: question,
          response: response,
          timestamp: new Date().toISOString()
        });

        // Keep only last 10 entries
        const trimmedHistory = history.slice(0, 10);

        chrome.storage.local.set({ history: trimmedHistory });
      });
    }
  }

  function checkForPendingAIText() {
    // Check if chrome.storage is available (extension context)
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['pendingAIText', 'timestamp'], function (result) {
        if (result.pendingAIText && result.timestamp) {
          // Check if the pending text is recent (within last 10 seconds)
          const now = Date.now();
          const timeDiff = now - result.timestamp;

          if (timeDiff < 10000) { // 10 seconds
            // Pre-fill the input with the pending text
            userInput.value = result.pendingAIText;
            userInput.focus();

            // Show a message indicating AI command was detected
            responseDiv.innerHTML = `<div style="color: #4CAF50; font-weight: bold;">🤖 AI command detected!</div><div style="margin-top: 8px; font-size: 14px; color: #666;">Processing: "${result.pendingAIText}"</div>`;
            responseDiv.className = 'response-box';

            // Clear the pending text from storage
            chrome.storage.local.remove(['pendingAIText', 'timestamp']);

            // Auto-submit after a short delay
            setTimeout(() => {
              if (userInput.value === result.pendingAIText) {
                handleSubmit();
              }
            }, 1000);
          } else {
            // Clean up old pending text
            chrome.storage.local.remove(['pendingAIText', 'timestamp']);
          }
        }
      });
    }
  }

  function loadHistory() {
    // Check if chrome.storage is available (extension context)
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['lastResponse'], function (result) {
        if (result.lastResponse) {
          responseDiv.textContent = result.lastResponse;
          responseDiv.className = 'response-box';
        }
      });
    }
  }
});
