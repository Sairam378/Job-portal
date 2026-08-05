import React, { useState, useEffect, useRef, useCallback } from 'react';
import './Chatbot.css';

function Chatbot() {
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [voiceError, setVoiceError] = useState(null);
    const [voices, setVoices] = useState([]);
    const messagesEndRef = useRef(null);
    const recognitionRef = useRef(null);

    // Initialize with a welcome message
    useEffect(() => {
        setMessages([{
            text: "Hello! I'm your job search assistant. How can I help you today?",
            sender: 'bot'
        }]);
    }, []);

    const generateLocalResponse = (message) => {
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
            return "Hello! How can I help you with your job search today?";
        } else if (lowerMessage.includes('job') || lowerMessage.includes('career')) {
            return "I can help you find jobs, prepare for interviews, or improve your resume. What specific assistance do you need?";
        } else if (lowerMessage.includes('resume') || lowerMessage.includes('cv')) {
            return "Here are some tips for your resume:\n1. Keep it concise (1-2 pages)\n2. Use action verbs\n3. Highlight achievements\n4. Include relevant keywords\n5. Proofread carefully";
        } else if (lowerMessage.includes('interview')) {
            return "Here are some interview tips:\n1. Research the company\n2. Practice common questions\n3. Dress professionally\n4. Arrive early\n5. Follow up with a thank you email";
        } else if (lowerMessage.includes('skill')) {
            return "Important job skills include:\n1. Communication\n2. Teamwork\n3. Problem-solving\n4. Time management\n5. Technical skills relevant to your field";
        } else if (lowerMessage.includes('thank')) {
            return "You're welcome! Is there anything else I can help you with?";
        } else {
            return "I can help you with:\n1. Job search strategies\n2. Resume writing\n3. Interview preparation\n4. Career advice\n5. Skill development\nWhat would you like to know more about?";
        }
    };

    const speak = useCallback((text) => {
        if (!window.speechSynthesis) {
            setVoiceError('Speech synthesis not supported in this browser');
            return;
        }

        try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);

            const preferredVoice = voices.find(voice => 
                voice.lang.includes('en') && voice.name.includes('Female')
            ) || voices.find(voice => voice.lang.includes('en')) || voices[0];

            if (preferredVoice) {
                utterance.voice = preferredVoice;
            }

            utterance.rate = 1;
            utterance.pitch = 1;
            utterance.volume = 1;

            utterance.onstart = () => {
                setIsSpeaking(true);
                setVoiceError(null);
            };

            utterance.onend = () => {
                setIsSpeaking(false);
            };

            utterance.onerror = (event) => {
                console.error('Speech synthesis error:', event);
                setIsSpeaking(false);
                setVoiceError('Error speaking: ' + event.error);
            };

            window.speechSynthesis.speak(utterance);
        } catch (error) {
            console.error('Speech synthesis error:', error);
            setVoiceError('Error initializing speech synthesis');
            setIsSpeaking(false);
        }
    }, [voices]);

    const handleSendMessage = useCallback(async () => {
        if (!inputMessage.trim()) return;

        const userMessage = { text: inputMessage, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');

        try {
            // Try to connect to the server first
            const response = await fetch('http://localhost:5000/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: inputMessage })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            if (!data.response) {
                throw new Error('No response from server');
            }

            const botMessage = { text: data.response, sender: 'bot' };
            setMessages(prev => [...prev, botMessage]);

            if (!isSpeaking) {
                speak(data.response);
            }
        } catch (error) {
            console.error('Server error, using local response:', error);
            // Use local response when server is unavailable
            const localResponse = generateLocalResponse(inputMessage);
            const botMessage = { 
                text: localResponse, 
                sender: 'bot',
                isLocal: true
            };
            setMessages(prev => [...prev, botMessage]);

            if (!isSpeaking) {
                speak(localResponse);
            }
        }
    }, [inputMessage, speak, isSpeaking]);

    // Load voices
    useEffect(() => {
        const loadVoices = () => {
            const availableVoices = window.speechSynthesis.getVoices();
            setVoices(availableVoices);
        };

        if (window.speechSynthesis) {
            loadVoices();
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }

        return () => {
            if (window.speechSynthesis) {
                window.speechSynthesis.onvoiceschanged = null;
            }
        };
    }, []);

    // Initialize speech recognition
    useEffect(() => {
        try {
            if ('webkitSpeechRecognition' in window) {
                recognitionRef.current = new window.webkitSpeechRecognition();
                recognitionRef.current.continuous = false;
                recognitionRef.current.interimResults = false;
                recognitionRef.current.lang = 'en-US';

                recognitionRef.current.onresult = (event) => {
                    const transcript = event.results[0][0].transcript;
                    setInputMessage(transcript);
                    handleSendMessage();
                };

                recognitionRef.current.onerror = (event) => {
                    console.error('Speech recognition error:', event.error);
                    setVoiceError('Error with voice recognition: ' + event.error);
                    setIsListening(false);
                };

                recognitionRef.current.onend = () => {
                    setIsListening(false);
                };
            } else {
                setVoiceError('Speech recognition is not supported in this browser');
            }
        } catch (error) {
            console.error('Error initializing speech recognition:', error);
            setVoiceError('Error initializing speech recognition: ' + error.message);
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, [handleSendMessage]);

    // Scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const startListening = () => {
        try {
            if (recognitionRef.current) {
                recognitionRef.current.start();
                setIsListening(true);
                setVoiceError(null);
            } else {
                setVoiceError('Speech recognition is not initialized');
            }
        } catch (error) {
            console.error('Error starting speech recognition:', error);
            setVoiceError('Error starting speech recognition: ' + error.message);
        }
    };

    const stopListening = () => {
        try {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
                setIsListening(false);
            }
        } catch (error) {
            console.error('Error stopping speech recognition:', error);
            setVoiceError('Error stopping speech recognition: ' + error.message);
        }
    };

    // Cleanup on component unmount
    useEffect(() => {
        return () => {
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, []);

    return (
        <div className="chatbot-container">
            <div className="chatbot-header">
                <h2>Job Search Assistant</h2>
            </div>
            {voiceError && (
                <div className="voice-error">
                    {voiceError}
                </div>
            )}
            <div className="chatbot-messages">
                {messages.map((message, index) => (
                    <div 
                        key={index} 
                        className={`message ${message.sender} ${message.isLocal ? 'local' : ''}`}
                    >
                        {message.text}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="chatbot-input">
                <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Type your message..."
                />
                <button 
                    type="button" 
                    className={`voice-button ${isListening ? 'listening' : ''} ${isSpeaking ? 'speaking' : ''}`}
                    onClick={isListening ? stopListening : startListening}
                    title={isListening ? "Stop Listening" : "Start Voice Input"}
                >
                    {isListening ? "🎤" : isSpeaking ? "🔊" : "🎤"}
                </button>
                <button type="submit">Send</button>
            </form>
        </div>
    );
}

export default Chatbot; 