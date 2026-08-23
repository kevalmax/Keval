document.addEventListener('DOMContentLoaded', () => {
    const chatContainer = document.getElementById('chat-container');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');
    const statusText = document.getElementById('status-text');

    // Function to add a message to the chat
    function addMessage(text, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');
        if (isUser) {
            messageDiv.classList.add('user-message');
            // User prefix optional, using simple formatting for now
            messageDiv.innerText = `> ${text}`;
        } else {
            messageDiv.classList.add('system-message');
            // Try to render basic markdown-like structures or just text
            messageDiv.innerHTML = text.replace(/\n/g, '<br>');
        }

        chatContainer.appendChild(messageDiv);
        // Scroll to bottom
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    // Function to handle sending message
    async function sendMessage() {
        const text = userInput.value.trim();
        if (!text) return;

        // Clear input and add user message
        userInput.value = '';
        addMessage(text, true);

        // Update status
        statusText.innerText = 'PROCESSING...';
        statusText.style.color = 'var(--alert-color)';

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: text }),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();

            // Revert status
            statusText.innerText = 'SYSTEM ONLINE';
            statusText.style.color = 'var(--hud-color)';

            if (data.response) {
                addMessage(data.response);
            } else if (data.error) {
                addMessage(`ERROR: ${data.error}`);
            }

        } catch (error) {
            console.error('Error:', error);
            statusText.innerText = 'ERROR DETECTED';
            statusText.style.color = 'var(--alert-color)';
            addMessage('SYSTEM ERROR: Unable to communicate with mainframe.');

            setTimeout(() => {
                statusText.innerText = 'SYSTEM ONLINE';
                statusText.style.color = 'var(--hud-color)';
            }, 3000);
        }
    }

    // Event listeners
    sendButton.addEventListener('click', sendMessage);

    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Focus input on load
    userInput.focus();
});
