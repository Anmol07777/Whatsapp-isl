import { useState, useRef } from 'react';
import ISLPlayer from './ISLPlayer';
import { Play, Pause, Volume2 } from 'lucide-react';

export default function MessageBubble({ message, isSent }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTTS = () => {
    const utterance = new SpeechSynthesisUtterance(message.content);
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
  };

  const formatTime = (ts) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (message.type === 'isl_video') {
    return (
      <div className={`flex flex-col mb-2 ${isSent ? 'items-end' : 'items-start'}`}>
        <ISLPlayer content={message.content} />
        <span className="text-[10px] text-[#8696a0] mt-1 px-2">
          {formatTime(message.timestamp)}
        </span>
      </div>
    );
  }

  return (
    <div className={`max-w-[85%] px-3 py-1.5 rounded-lg shadow-md relative group ${
      isSent ? 'bg-[#005c4b] text-[#e9edef] rounded-tr-none' : 'bg-[#202c33] text-[#e9edef] rounded-tl-none'
    }`}>
      
      {/* Sender name for received messages */}
      {!isSent && (
        <p className="text-[11px] font-bold text-purple-400 mb-0.5">
          {message.sender === 'normal' ? 'Normal User' : 'Hearing-Impaired User'}
        </p>
      )}

      {/* Message Content */}
      <div className="pr-12">
        {message.type === 'audio' && (
          <div className="flex items-center space-x-2 py-1">
            <button 
              onClick={toggleAudio}
              className="w-10 h-10 rounded-full bg-black/20 flex items-center justify-center hover:bg-black/30 transition-colors"
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-1" />}
            </button>
            <div className="flex-1">
              <div className="h-1 bg-white/20 rounded-full w-24 overflow-hidden">
                <div className={`h-full bg-white transition-all duration-300 ${isPlaying ? 'w-full' : 'w-0'}`} />
              </div>
              <p className="text-[10px] text-[#8696a0] mt-1">Audio Message</p>
            </div>
            <audio 
              ref={audioRef} 
              src={message.audioUrl} 
              onEnded={() => setIsPlaying(false)}
              className="hidden" 
            />
          </div>
        )}

        {message.type === 'audio_tts' && (
          <div className="flex items-center space-x-3 py-1">
            <button 
              onClick={handleTTS}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isPlaying ? 'bg-[#00a884] scale-110 shadow-lg' : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <Volume2 size={20} className={isPlaying ? 'animate-pulse' : ''} />
            </button>
            <div>
              <p className="text-sm font-medium">{message.text}</p>
              <p className="text-[10px] text-[#8696a0]">🔊 Tap to hear voice</p>
            </div>
          </div>
        )}

        {message.type === 'converted_text' && (
          <div className="flex flex-col">
            <div className="flex items-center space-x-1 mb-1">
              <span className="text-[9px] bg-purple-500/20 text-purple-300 px-1.5 rounded-sm font-bold border border-purple-500/30">FROM ISL</span>
            </div>
            <p className="text-sm">{message.text}</p>
          </div>
        )}

        {(message.type === 'text') && (
          <p className="text-sm leading-relaxed">{message.text}</p>
        )}
      </div>

      {/* Timestamp */}
      <span className="absolute bottom-1 right-2 text-[9px] text-[#8696a0] flex items-center">
        {formatTime(message.timestamp)}
        {isSent && (
          <span className="ml-1 text-[#53bdeb]">
            <svg viewBox="0 0 16 11" width="16" height="11" fill="currentColor"><path d="M15.01 3.316l-.478-.372a.365.365 0 00-.51.063L8.666 9.88a.32.32 0 01-.484.032l-.358-.325a.319.319 0 00-.484.032l-.378.48a.418.418 0 00.036.54l1.32 1.267a.32.32 0 00.484-.034l6.272-8.048a.366.366 0 00-.064-.512zm-4.1 0l-.478-.372a.365.365 0 00-.51.063L4.566 9.88a.32.32 0 01-.484.032L1.892 7.77a.366.366 0 00-.516.005l-.423.433a.364.364 0 00.006.514l3.255 3.185a.32.32 0 00.484-.033l6.272-8.048a.365.365 0 00-.063-.51z"></path></svg>
          </span>
        )}
      </span>
    </div>
  );
}
