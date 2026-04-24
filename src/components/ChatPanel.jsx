import { useState, useEffect, useRef } from 'react';
import { Send, Smile, Video } from 'lucide-react';
import MessageBubble from './MessageBubble';
import AudioRecorder from './AudioRecorder';
import GestureRecorder from './GestureRecorder';
import { islDictionary, islAlphabet } from '../utils/islDictionary';

export default function ChatPanel({ userType, recipient, messages, onSendMessage }) {
  const [inputText, setInputText] = useState('');
  const [showGestureRecorder, setShowGestureRecorder] = useState(false);
  const messagesEndRef = useRef(null);

  const isNormalUser = userType === 'normal';
  const chatTitle = recipient?.name || 'User';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendText = (e) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendMessage({
        sender: userType,
        type: 'text',
        text: inputText.trim()
      });
      setInputText('');
    }
  };

  const handleSendISL = () => {
    if (inputText.trim()) {
      const text = inputText.trim().toLowerCase();
      const words = text.split(/\s+/);
      const cards = [];

      words.forEach(word => {
        if (islDictionary[word]) {
          cards.push({ type: 'word', word, ...islDictionary[word] });
        } else {
          // Spell it out
          [...word].forEach(letter => {
            const upLetter = letter.toUpperCase();
            if (islAlphabet[upLetter]) {
              cards.push({ type: 'letter', letter: upLetter, ...islAlphabet[upLetter] });
            }
          });
        }
      });

      onSendMessage({
        sender: userType,
        type: 'isl_video',
        content: {
          originalText: inputText.trim(),
          cards
        },
        text: `📤 Sent as ISL: ${inputText.trim()}`
      });
      setInputText('');
    }
  };

  const handleSendAudio = (audioUrl) => {
    onSendMessage({
      sender: userType,
      type: 'audio',
      audioUrl,
      text: 'Voice Message'
    });
  };

  const handleGestureText = (text) => {
    onSendMessage({
      sender: userType,
      type: 'converted_text',
      text
    });
  };

  const handleGestureAudio = (text) => {
    onSendMessage({
      sender: userType,
      type: 'audio_tts',
      text,
      content: text
    });
    // Receiver will handle TTS on click, but we can also speak it locally for feedback
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col h-full bg-[#0b141a] flex-1 relative">
      {/* Header */}
      <div className="h-16 bg-[#202c33] flex items-center px-4">
        <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center mr-4">
          <span className="text-white font-bold">{chatTitle.charAt(0)}</span>
        </div>
        <div className="flex-1">
          <h2 className="text-[#e9edef] font-semibold">{chatTitle}</h2>
          <p className="text-[#8696a0] text-xs">online</p>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0b141a] bg-opacity-90 relative"
           style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundSize: 'contain', backgroundBlendMode: 'overlay' }}>
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === userType ? 'justify-end' : 'justify-start'}`}>
            <MessageBubble 
              message={msg} 
              isSent={msg.sender === userType} 
            />
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-[#202c33] p-3 flex items-end space-x-2">
        {isNormalUser ? (
          // Normal User Input Bar
          <>
            <button className="p-2 text-[#8696a0] hover:text-[#d1d7db] transition-colors">
              <Smile size={24} />
            </button>
            <div className="flex-1 bg-[#2a3942] rounded-lg flex items-center px-2 py-1">
              <input 
                type="text" 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendText(e)}
                placeholder="Type a message"
                className="w-full bg-transparent text-[#e9edef] p-2 outline-none"
              />
              {inputText.trim() && (
                <button 
                  onClick={handleSendISL}
                  className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-xs font-bold whitespace-nowrap transition-colors mr-1"
                  title="Send as ISL gesture translation"
                >
                  Send as ISL
                </button>
              )}
            </div>
            {inputText.trim() ? (
              <button onClick={handleSendText} className="p-3 bg-[#00a884] rounded-full text-white hover:bg-[#008f6f] transition-colors">
                <Send size={20} className="ml-1" />
              </button>
            ) : (
              <AudioRecorder onSendAudio={handleSendAudio} />
            )}
          </>
        ) : (
          // Hearing Impaired User Input Bar
          <div className="flex w-full items-center justify-between">
            <button 
              onClick={() => setShowGestureRecorder(true)}
              className="flex-1 bg-[#00a884] hover:bg-[#008f6f] text-white py-3 rounded-lg font-bold flex items-center justify-center transition-colors shadow-lg text-lg"
            >
              <Video className="mr-2" size={24} /> Record Gesture
            </button>
          </div>
        )}
      </div>

      {showGestureRecorder && (
        <GestureRecorder 
          onClose={() => setShowGestureRecorder(false)} 
          onSendText={handleGestureText}
          onSendAudio={handleGestureAudio}
        />
      )}
    </div>
  );
}
