document.addEventListener('DOMContentLoaded', () => {
    const chatHistory = document.getElementById('chat-history');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');

    function addMessage(sender, text) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message');
        if (sender === 'user') {
            msgDiv.classList.add('user-message');
            msgDiv.innerHTML = `<strong>USER:</strong> ${text}`;
        } else {
            msgDiv.classList.add('ai-message');
            msgDiv.innerHTML = `<strong>J.A.R.V.I.S.:</strong> ${text}`;
        }
        chatHistory.appendChild(msgDiv);
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    async function sendMessage() {
        const text = userInput.value.trim();
        if (!text) return;

        addMessage('user', text);
        userInput.value = '';
        userInput.disabled = true;
        sendButton.disabled = true;

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ message: text })
            });

            const data = await response.json();

            if (response.ok) {
                addMessage('ai', data.reply);
            } else {
                addMessage('ai', `[SYSTEM ERROR]: ${data.error}`);
            }
        } catch (error) {
            console.error('Network Error:', error);
            addMessage('ai', '[SYSTEM ERROR]: Network connectivity issues detected.');
        } finally {
            userInput.disabled = false;
            sendButton.disabled = false;
            userInput.focus();
        }
    }

    sendButton.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Initial greeting
    setTimeout(() => {
        addMessage('ai', 'Systems online. How may I assist you today?');
    }, 500);
});
