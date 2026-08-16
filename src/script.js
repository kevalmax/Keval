const statusText = document.getElementById('status-text');
const chatBox = document.getElementById('chat-box');
const startBtn = document.getElementById('start-btn');
const timeEl = document.getElementById('time');
const dateEl = document.getElementById('date');

function updateClock() {
    const now = new Date();
    timeEl.textContent = now.toLocaleTimeString('en-US', { hour12: false });
    dateEl.textContent = now.toISOString().split('T')[0];
}

setInterval(updateClock, 1000);
updateClock();

function addMessage(sender, text) {
    const div = document.createElement('div');
    div.className = `chat-message chat-${sender.toLowerCase()}`;
    div.textContent = `${sender}: ${text}`;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

let recognition;
let synth = window.speechSynthesis;

if ('webkitSpeechRecognition' in window) {
    recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = function() {
        statusText.textContent = "Listening...";
        statusText.style.color = "#0f0";
    };

    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript;
        addMessage('USER', transcript);
        processCommand(transcript);
    };

    recognition.onerror = function(event) {
        statusText.textContent = "Error occurred in recognition: " + event.error;
        statusText.style.color = "#f00";
        setTimeout(() => {
            statusText.textContent = "Awaiting input...";
            statusText.style.color = "#0ff";
        }, 3000);
    };

    recognition.onend = function() {
        if (statusText.textContent === "Listening...") {
            statusText.textContent = "Awaiting input...";
            statusText.style.color = "#0ff";
        }
    };
} else {
    addMessage('SYSTEM', 'Speech Recognition API not supported in this browser.');
}

async function callGemini(prompt) {
    try {
        const response = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data.response;
    } catch (error) {
        console.error("Error communicating with JARVIS server:", error);
        return "I'm sorry, sir. I am currently unable to connect to the mainframe.";
    }
}

async function processCommand(command) {
    statusText.textContent = "Processing...";
    statusText.style.color = "#ff0";

    const responseText = await callGemini(command);

    setTimeout(() => {
        addMessage('JARVIS', responseText);
        speak(responseText);
        statusText.textContent = "Awaiting input...";
        statusText.style.color = "#0ff";
    }, 800);
}

function speak(text) {
    if (synth.speaking) {
        console.error('speechSynthesis.speaking');
        return;
    }
    const utterThis = new SpeechSynthesisUtterance(text);

    // Try to find a British male voice for JARVIS if possible
    const voices = synth.getVoices();
    const jarvisVoice = voices.find(v => (v.name.includes('UK English Male') || v.name.includes('Google UK English Male')) && v.lang.includes('en-GB'));
    if (jarvisVoice) {
        utterThis.voice = jarvisVoice;
    }

    utterThis.pitch = 1;
    utterThis.rate = 1;
    synth.speak(utterThis);
}

// Need to load voices
speechSynthesis.onvoiceschanged = function() {
    // Voices loaded
};

startBtn.addEventListener('click', () => {
    if (recognition) {
        try {
            recognition.start();
        } catch(e) {
            console.log("Recognition already started or error: ", e);
        }
    } else {
        alert("Speech recognition is not supported in your browser. Please use Chrome.");
    }
});

// Initialization sequence
setTimeout(() => {
    addMessage('SYSTEM', 'J.A.R.V.I.S. Initialized.');
    addMessage('JARVIS', 'Good day, sir. Systems are online.');
}, 1000);
