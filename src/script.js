document.addEventListener('DOMContentLoaded', () => {
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const chatOutput = document.getElementById('chat-output');

    const appendMessage = (text, sender) => {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('chat-message', sender === 'user' ? 'user-message' : 'ai-message');

        if (sender === 'user') {
            msgDiv.textContent = `USER> ${text}`;
            chatOutput.appendChild(msgDiv);
        } else {
            // Typing effect for AI
            msgDiv.textContent = 'J.A.R.V.I.S.> ';
            chatOutput.appendChild(msgDiv);

            let index = 0;
            const typingInterval = setInterval(() => {
                if (index < text.length) {
                    msgDiv.textContent += text.charAt(index);
                    index++;
                    chatOutput.scrollTop = chatOutput.scrollHeight;
                } else {
                    clearInterval(typingInterval);
                }
            }, 10); // Typing speed
        }

        chatOutput.scrollTop = chatOutput.scrollHeight;
    };

    const sendMessage = async () => {
        const text = chatInput.value.trim();
        if (!text) return;

        appendMessage(text, 'user');
        chatInput.value = '';
        chatInput.focus();

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ prompt: text })
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            appendMessage(data.response, 'ai');
        } catch (error) {
            console.error('Error:', error);
            appendMessage('[SYSTEM ERROR: Unable to communicate with mainframe]', 'ai');
        }
    };

    sendBtn.addEventListener('click', sendMessage);

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Initial greeting
    setTimeout(() => {
        appendMessage('System initialized. How may I assist you today?', 'ai');
    }, 1000);
});
