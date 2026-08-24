document.addEventListener('DOMContentLoaded', () => {
    const chatOutput = document.getElementById('chat-output');
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const clockElement = document.getElementById('clock');
    const dataStream = document.getElementById('data-stream');

    // Update clock
    function updateClock() {
        const now = new Date();
        const timeString = now.toISOString().replace('T', ' ').substring(0, 19) + 'Z';
        clockElement.textContent = timeString;
    }
    setInterval(updateClock, 1000);
    updateClock();

    // Generate random data stream for footer
    function generateDataStream() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()';
        let stream = '';
        for (let i = 0; i < 200; i++) {
            stream += chars.charAt(Math.floor(Math.random() * chars.length));
            if (Math.random() > 0.8) stream += ' [DATA_BLOCK_' + Math.floor(Math.random() * 999) + '] ';
        }
        dataStream.textContent = stream;
    }
    setInterval(generateDataStream, 5000);
    generateDataStream();

    // Add message to chat UI
    function appendMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', sender);

        // Simple Markdown parsing for bold and code (very basic)
        let formattedText = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/`(.*?)`/g, '<span style="background: rgba(0,229,255,0.2); padding: 2px;">$1</span>')
            .replace(/\n/g, '<br>');

        msgDiv.innerHTML = formattedText;
        chatOutput.appendChild(msgDiv);
        chatOutput.scrollTop = chatOutput.scrollHeight;
    }

    // Handle form submission
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const message = userInput.value.trim();
        if (!message) return;

        // Display user message
        appendMessage(message, 'user');
        userInput.value = '';

        // Show processing indicator
        const processingDiv = document.createElement('div');
        processingDiv.classList.add('message', 'system');
        processingDiv.textContent = 'Processing request...';
        processingDiv.id = 'processing-indicator';
        chatOutput.appendChild(processingDiv);
        chatOutput.scrollTop = chatOutput.scrollHeight;

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message })
            });

            const data = await response.json();

            // Remove processing indicator
            const indicator = document.getElementById('processing-indicator');
            if (indicator) indicator.remove();

            if (response.ok) {
                appendMessage(data.response, 'jarvis');
            } else {
                appendMessage('ERROR: ' + (data.error || 'System malfunction.'), 'system');
            }

        } catch (error) {
            console.error('Network Error:', error);
            const indicator = document.getElementById('processing-indicator');
            if (indicator) indicator.remove();
            appendMessage('CRITICAL ERROR: Unable to establish connection to core servers.', 'system');
        }
    });
});
