import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Play, Pause } from 'lucide-react';

export default function ISLPlayer({ content }) {
  const { originalText, cards } = content;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const nextCard = useCallback(() => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsPlaying(false);
    }
  }, [currentIndex, cards.length]);

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const replay = () => {
    setCurrentIndex(0);
    setIsPlaying(true);
  };

  useEffect(() => {
    let timer;
    if (isPlaying) {
      timer = setTimeout(() => {
        nextCard();
      }, 1500);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, nextCard]);

  const currentCard = cards[currentIndex];

  return (
    <div className="flex flex-col w-full max-w-[400px] bg-[#1e1b4b] rounded-xl overflow-hidden shadow-2xl border-l-4 border-[#7c3aed] relative">
      {/* Badge */}
      <div className="absolute top-2 right-2 bg-[#7c3aed] text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10">
        ISL
      </div>

      {/* Main Display Area */}
      <div className="aspect-square flex flex-col items-center justify-center p-6 text-center relative transition-colors duration-500"
           style={{ backgroundColor: currentCard.color || '#312e81' }}>
        
        {/* Emoji/Visual */}
        <div className="text-[100px] mb-4 animate-bounce-slow">
          {currentCard.emoji}
        </div>
        
        {/* Label/Letter */}
        <div className="bg-black/30 px-4 py-1 rounded-full backdrop-blur-sm">
          <span className="text-white text-2xl font-black uppercase tracking-widest">
            {currentCard.type === 'letter' ? currentCard.letter : currentCard.word}
          </span>
        </div>

        {/* Description Hint */}
        <p className="text-white/80 text-sm mt-4 font-medium italic">
          {currentCard.description}
        </p>

        {/* Controls Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-4 flex items-center justify-between opacity-0 hover:opacity-100 transition-opacity bg-gradient-to-t from-black/60 to-transparent">
          <button onClick={prevCard} disabled={currentIndex === 0} className="p-2 text-white disabled:opacity-30">
            <ChevronLeft />
          </button>
          
          <div className="flex space-x-4">
             <button onClick={() => setIsPlaying(!isPlaying)} className="p-2 text-white bg-white/20 rounded-full">
              {isPlaying ? <Pause /> : <Play />}
            </button>
            <button onClick={replay} className="p-2 text-white bg-white/20 rounded-full">
              <RotateCcw size={20} />
            </button>
          </div>

          <button onClick={nextCard} disabled={currentIndex === cards.length - 1} className="p-2 text-white disabled:opacity-30">
            <ChevronRight />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 bg-gray-800 w-full relative">
        <div 
          className="h-full bg-[#7c3aed] transition-all duration-300 ease-linear"
          style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
        />
      </div>

      {/* Caption/Original Text */}
      <div className="p-3 bg-black/40 border-t border-white/5">
        <p className="text-[#8696a0] text-[10px] uppercase font-bold mb-1 tracking-tighter">Original Message</p>
        <p className="text-[#e9edef] text-sm leading-tight italic">
          "{originalText}"
        </p>
      </div>

      {/* Index Counter */}
      <div className="absolute bottom-12 right-4 text-white/40 text-[10px] font-mono">
        {currentIndex + 1} / {cards.length}
      </div>
    </div>
  );
}
