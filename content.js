// Content script to detect /ai pattern in text inputs
(function () {
    'use strict';

    // Function to check if element is a text input
    function isTextInput(element) {
        if (!element) return false;

        const tagName = element.tagName.toLowerCase();

        // Check for textarea
        if (tagName === 'textarea') return true;

        // Check for input with text-like types
        if (tagName === 'input') {
            const type = (element.type || '').toLowerCase();
            const textTypes = ['text', 'search', 'url', 'email', 'password', ''];
            return textTypes.includes(type);
        }

        // Check for contenteditable elements
        if (element.contentEditable === 'true') return true;

        return false;
    }

    // Function to extract text after /ai
    function extractAIText(text) {
        // Handle both /ai and /AI (case insensitive)
        // Support multi-line text by using dotall flag and handling line breaks
        const match = text.match(/\/ai\s+(.+)$/is);
        return match ? match[1].trim() : null;
    }

    // Helper function to set input value for different input types
    function setInputValue(element, value) {
        try {
            if (element.tagName.toLowerCase() === 'textarea' || element.tagName.toLowerCase() === 'input') {
                element.value = value;
                // Trigger input event to notify any listeners
                element.dispatchEvent(new Event('input', { bubbles: true }));
            } else if (element.contentEditable === 'true') {
                element.textContent = value;
                // Trigger input event for contenteditable
                element.dispatchEvent(new Event('input', { bubbles: true }));
            }
        } catch (error) {
            console.warn('Could not set input value:', error);
        }
    }

    // Function to extract context from the DOM around the input element
    function extractDOMContext(element) {
        try {
            const context = {
                url: window.location.href,
                title: document.title || 'Untitled Page',
                inputContext: getInputContext(element),
                pageContext: getPageContext()
            };

            // Add debug info to verify we're getting the right page
            context.debug = {
                hostname: window.location.hostname,
                extensionId: chrome.runtime.id,
                timestamp: new Date().toISOString()
            };

            return context;
        } catch (error) {
            console.warn('Error extracting DOM context:', error);
            return {
                url: window.location.href || 'unknown',
                title: 'Error extracting context',
                error: error.message
            };
        }
    }

    // Get context specific to the input element
    function getInputContext(element) {
        const context = {
            tagName: element.tagName.toLowerCase(),
            type: element.type || 'unknown',
            placeholder: element.placeholder || '',
            name: element.name || '',
            id: element.id || '',
            className: element.className || ''
        };

        // Get labels associated with this input
        const labels = [];
        if (element.id) {
            const label = document.querySelector(`label[for="${element.id}"]`);
            if (label) labels.push(label.textContent.trim());
        }

        // Check for parent labels
        let parent = element.parentElement;
        while (parent && parent !== document.body) {
            if (parent.tagName.toLowerCase() === 'label') {
                labels.push(parent.textContent.replace(element.value || '', '').trim());
                break;
            }
            parent = parent.parentElement;
        }

        context.labels = labels;

        // Get nearby text content for context
        const nearbyText = [];
        const siblings = element.parentElement ? Array.from(element.parentElement.children) : [];
        siblings.forEach(sibling => {
            if (sibling !== element && sibling.textContent.trim()) {
                nearbyText.push(sibling.textContent.trim().substring(0, 100));
            }
        });

        context.nearbyText = nearbyText.slice(0, 3); // Limit to 3 nearby elements

        return context;
    }

    // Get general page context
    function getPageContext() {
        const context = {
            domain: window.location.hostname,
            pathname: window.location.pathname,
            protocol: window.location.protocol
        };

        try {
            // Detect common page types
            const bodyText = document.body ? document.body.textContent.toLowerCase() : '';
            const url = window.location.href.toLowerCase();

            // Common form types
            if (url.includes('contact') || bodyText.includes('contact us')) {
                context.pageType = 'contact_form';
            } else if (url.includes('review') || bodyText.includes('review') || bodyText.includes('rating')) {
                context.pageType = 'review_form';
            } else if (url.includes('comment') || bodyText.includes('comment')) {
                context.pageType = 'comment_section';
            } else if (url.includes('profile') || url.includes('account') || bodyText.includes('profile')) {
                context.pageType = 'profile_form';
            } else if (url.includes('search') || bodyText.includes('search')) {
                context.pageType = 'search';
            } else if (url.includes('checkout') || url.includes('cart') || bodyText.includes('checkout')) {
                context.pageType = 'checkout_form';
            } else if (url.includes('login') || url.includes('signin') || bodyText.includes('sign in')) {
                context.pageType = 'login_form';
            } else if (url.includes('register') || url.includes('signup') || bodyText.includes('sign up')) {
                context.pageType = 'registration_form';
            }

            // Get main headings for additional context
            const headings = [];
            const h1Elements = document.querySelectorAll('h1, h2, h3');
            for (let i = 0; i < Math.min(3, h1Elements.length); i++) {
                headings.push(h1Elements[i].textContent.trim().substring(0, 50));
            }
            context.headings = headings;

        } catch (error) {
            console.warn('Error getting page context:', error);
            context.error = error.message;
        }

        return context;
    }

    // Function to handle keydown events
    function handleKeyDown(event) {
        // Only process Enter key
        if (event.key !== 'Enter') return;

        const element = event.target;

        // Check if it's a text input
        if (!isTextInput(element)) return;

        // Get the current value
        let currentValue = '';
        if (element.tagName.toLowerCase() === 'textarea' || element.tagName.toLowerCase() === 'input') {
            currentValue = element.value;
        } else if (element.contentEditable === 'true') {
            currentValue = element.textContent || element.innerText || '';
        }

        // Check for /ai pattern
        const aiText = extractAIText(currentValue);
        if (aiText) {
            // Prevent the default enter action
            event.preventDefault();
            event.stopPropagation();

            // Show loading state in the input
            setInputValue(element, 'Processing your request...');
            element.disabled = true;

            showAINotification('Processing your request...');

            // Extract DOM context from the current webpage
            const domContext = extractDOMContext(element);

            // Send message to background script to process AI request
            chrome.runtime.sendMessage({
                action: 'processAIRequest',
                text: aiText,
                context: domContext
            }, (response) => {
                // Display the AI response in the same input
                if (response && response.success && response.result) {
                    setInputValue(element, response.result);
                    // Auto-select the text for easy copying/editing
                    if (element.select) {
                        element.select();
                    }
                    // Show success notification with the response
                    //showResponseNotification(response.result, true);
                } else {
                    const errorMsg = response?.error || 'Error: Could not process your request';
                    setInputValue(element, errorMsg);
                    // Show error notification
                    showResponseNotification(errorMsg, false);
                }
                element.disabled = false;
                element.focus();
            });
        }
    }

    // Add event listener to document
    document.addEventListener('keydown', handleKeyDown, true);

    // Also listen for dynamically added elements
    const observer = new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
            mutation.addedNodes.forEach(function (node) {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    // Check if the added node or its descendants are text inputs
                    const inputs = node.querySelectorAll ?
                        node.querySelectorAll('input[type="text"], input:not([type]), input[type="search"], input[type="url"], input[type="email"], textarea, [contenteditable="true"]') :
                        [];

                    // The event listener is already on document, so new elements will be caught
                    // This observer is mainly for logging or future enhancements
                }
            });
        });
    });

    // Start observing
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    // Function to show a brief notification
    function showAINotification(text) {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #4CAF50;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 14px;
      max-width: 300px;
      animation: slideInFromRight 0.3s ease-out;
    `;

        // Add CSS animation
        if (!document.getElementById('ai-plugin-styles')) {
            const style = document.createElement('style');
            style.id = 'ai-plugin-styles';
            style.textContent = `
        @keyframes slideInFromRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutToRight {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `;
            document.head.appendChild(style);
        }

        notification.innerHTML = `
      <div style="font-weight: bold; margin-bottom: 4px;">🤖 Processing AI Request...</div>
      <div style="font-size: 12px; opacity: 0.9;">"${text.length > 30 ? text.substring(0, 30) + '...' : text}"</div>
    `;

        document.body.appendChild(notification);

        // Remove notification after 2 seconds (shorter since processing is quick)
        setTimeout(() => {
            notification.style.animation = 'slideOutToRight 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 2000);
    }

    // Function to show response notification
    function showResponseNotification(response, isSuccess) {
        // Create notification element
        const notification = document.createElement('div');
        const backgroundColor = isSuccess ? '#4CAF50' : '#f44336';
        const emoji = isSuccess ? '✅' : '❌';

        notification.style.cssText = `
      position: fixed;
      top: 70px;
      right: 20px;
      background: ${backgroundColor};
      color: white;
      padding: 16px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 14px;
      max-width: 350px;
      max-height: 200px;
      overflow-y: auto;
      animation: slideInFromRight 0.3s ease-out;
    `;

        notification.innerHTML = `
      <div style="font-weight: bold; margin-bottom: 8px;">${emoji} AI Response</div>
      <div style="font-size: 13px; line-height: 1.4; opacity: 0.95;">${response.length > 200 ? response.substring(0, 200) + '...' : response}</div>
      <div style="font-size: 11px; margin-top: 8px; opacity: 0.8; font-style: italic;">Response also available in the input field</div>
    `;

        document.body.appendChild(notification);

        // Remove notification after 6 seconds (longer for response)
        setTimeout(() => {
            notification.style.animation = 'slideOutToRight 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 6000);
    }

    console.log('AI Chrome Plugin content script loaded');
})();