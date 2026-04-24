import { islDictionary, getLetterColor } from '../utils/islDictionary';

export default function ISLVideoPlayer({ text }) {
  if (!text) return null;

  const words = text.toLowerCase().trim().split(/\s+/);

  return (
    <div className="flex flex-wrap gap-2 mb-2 p-1 border-l-4 border-purple-500 rounded bg-black/20">
      {words.map((word, wIdx) => {
        if (islDictionary[word]) {
          // Known word, display word card
          const { color, label } = islDictionary[word];
          return (
            <div 
              key={`w-${wIdx}`} 
              className={`flex items-center justify-center w-16 h-12 rounded text-white font-bold shadow ${color}`}
              title={`ISL for ${label}`}
            >
              {label}
            </div>
          );
        } else {
          // Unknown word, spell it out
          return (
            <div key={`w-${wIdx}`} className="flex gap-1 bg-black/30 p-1 rounded">
              {word.split('').map((char, cIdx) => (
                <div 
                  key={`c-${wIdx}-${cIdx}`}
                  className={`flex items-center justify-center w-8 h-8 rounded text-white text-xs font-bold shadow ${getLetterColor(char)}`}
                >
                  {char.toUpperCase()}
                </div>
              ))}
            </div>
          );
        }
      })}
    </div>
  );
}
