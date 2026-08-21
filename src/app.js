document.addEventListener('DOMContentLoaded', () => {
    const chatHistory = document.getElementById('chat-history');
    const userInput = document.getElementById('user-input');
    const cpuLoadEl = document.getElementById('cpu-load');
    const memLoadEl = document.getElementById('mem-load');

    // Simulated Ambient HUD Updates
    setInterval(() => {
        const cpu = Math.floor(Math.random() * 20) + 5; // 5-25%
        cpuLoadEl.textContent = `${cpu}%`;

        const mem = (Math.random() * 2 + 3).toFixed(1); // 3.0-5.0GB
        memLoadEl.textContent = `${mem}GB`;
    }, 2000);

    function addMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', sender);
        msgDiv.textContent = text;
        chatHistory.appendChild(msgDiv);
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    async function sendMessage(message) {
        addMessage(`> ${message}`, 'user');
        userInput.value = '';
        userInput.disabled = true;

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ message })
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();

            // Simulate typewriter effect for J.A.R.V.I.S. response
            typeWriterEffect(data.reply);
        } catch (error) {
            console.error('Error:', error);
            addMessage('SYSTEM ERROR: UNABLE TO CONNECT TO MAINFRAME.', 'system');
            userInput.disabled = false;
            userInput.focus();
        }
    }

    function typeWriterEffect(text) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', 'system');
        chatHistory.appendChild(msgDiv);

        let i = 0;
        const speed = 20; // ms per character

        function type() {
            if (i < text.length) {
                msgDiv.textContent += text.charAt(i);
                i++;
                chatHistory.scrollTop = chatHistory.scrollHeight;
                setTimeout(type, speed);
            } else {
                userInput.disabled = false;
                userInput.focus();
            }
        }

        type();
    }

    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && userInput.value.trim() !== '') {
            sendMessage(userInput.value.trim());
        }
    });

    // Initial focus
    userInput.focus();
});