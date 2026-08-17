const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-button');

// Add initial J.A.R.V.I.S. greeting
addMessage("Good day. I am J.A.R.V.I.S. How may I be of assistance?", 'jarvis-message');

function addMessage(text, className) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', className);
    messageDiv.textContent = text;
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    // Display user message
    addMessage(message, 'user-message');
    userInput.value = '';

    // Disable input while waiting for response
    userInput.disabled = true;
    sendButton.disabled = true;

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message }),
        });

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await response.json();
        if (data.reply) {
            addMessage(data.reply, 'jarvis-message');
        } else if (data.error) {
            addMessage(`Error: ${data.error}`, 'jarvis-message');
        }
    } catch (error) {
        console.error('Error:', error);
        addMessage("I'm sorry, I seem to be experiencing a connection issue.", 'jarvis-message');
    } finally {
        // Re-enable input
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
