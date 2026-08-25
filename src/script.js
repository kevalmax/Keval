document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatHistory = document.getElementById('chat-history');

    // Setup animated graphs
    const leftCanvas = document.getElementById('left-graph');
    const rightCanvas = document.getElementById('right-graph');

    function initGraph(canvas) {
        const ctx = canvas.getContext('2d');
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;

        let offset = 0;

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(0, 255, 255, 0.8)';
            ctx.lineWidth = 2;

            for (let x = 0; x < canvas.width; x += 5) {
                // Sine wave formula for simple animated graph
                const y = canvas.height/2 + Math.sin((x + offset) * 0.05) * (canvas.height/4) + Math.random() * 10 - 5;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();

            offset += 2;
            requestAnimationFrame(draw);
        }
        draw();
    }

    // Slight delay to ensure layout is complete before sizing canvas
    setTimeout(() => {
        initGraph(leftCanvas);
        initGraph(rightCanvas);
    }, 100);

    // Chat handling
    function appendMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', sender);

        // Simple typing effect for J.A.R.V.I.S.
        if (sender === 'jarvis') {
            chatHistory.appendChild(msgDiv);
            let i = 0;
            function typeWriter() {
                if (i < text.length) {
                    msgDiv.innerHTML += text.charAt(i);
                    i++;
                    chatHistory.scrollTop = chatHistory.scrollHeight;
                    setTimeout(typeWriter, 20); // speed of typing
                }
            }
            typeWriter();
        } else {
            msgDiv.textContent = text;
            chatHistory.appendChild(msgDiv);
            chatHistory.scrollTop = chatHistory.scrollHeight;
        }
    }

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const message = chatInput.value.trim();
        if (!message) return;

        // 1. Show user message
        appendMessage(message, 'user');
        chatInput.value = '';
        chatInput.focus();

        // 2. Send to backend
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();

            // 3. Show J.A.R.V.I.S. response
            appendMessage(data.response, 'jarvis');
        } catch (error) {
            console.error('Error:', error);
            appendMessage('Error: Connection to AI core lost.', 'jarvis');
        }
    });
});
