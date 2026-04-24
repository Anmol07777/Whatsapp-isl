import { useEffect, useRef, useState } from 'react';
import { X, Camera as CameraIcon, Send, Volume2, Trash2, Delete } from 'lucide-react';
import { recognizeGesture, GESTURE_HINTS } from '../utils/gestureRules';

export default function GestureRecorder({ onClose, onSendText, onSendAudio }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  
  const [currentLetter, setCurrentLetter] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [sentence, setSentence] = useState('');
  const [handDetected, setHandDetected] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  // Recognition state refs (to avoid re-creating closure closures)
  const historyRef = useRef([]);
  const lastAddRef = useRef(0);
  const sentenceRef = useRef('');
  const handsRef = useRef(null);
  const cameraRef = useRef(null);

  useEffect(() => {
    // 1. Initialize MediaPipe
    const hands = new window.Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7
    });

    hands.onResults((results) => {
      const canvasCtx = canvasRef.current?.getContext('2d');
      if (!canvasCtx || !canvasRef.current) return;

      canvasCtx.save();
      canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      
      // Draw mirrored video
      canvasCtx.translate(canvasRef.current.width, 0);
      canvasCtx.scale(-1, 1);
      canvasCtx.drawImage(results.image, 0, 0, canvasRef.current.width, canvasRef.current.height);

      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        setHandDetected(true);
        const landmarks = results.multiHandLandmarks[0];

        // Draw Skeleton
        window.drawConnectors(canvasCtx, landmarks, window.HAND_CONNECTIONS, { color: '#00FF00', lineWidth: 2 });
        window.drawLandmarks(canvasCtx, landmarks, { color: '#FF0000', lineWidth: 1, radius: 4 });

        // Recognize
        const { letter, confidence: conf } = recognizeGesture(landmarks);
        
        // Smoothing Buffer
        const history = historyRef.current;
        history.push(letter);
        if (history.length > 15) history.shift();

        // Find most common in last 10
        const counts = {};
        let mostFrequent = '?';
        let maxCount = 0;
        for (const l of history) {
          counts[l] = (counts[l] || 0) + 1;
          if (counts[l] > maxCount) {
            maxCount = counts[l];
            mostFrequent = l;
          }
        }

        // Must appear at least 9 out of 15 times to be solid
        if (maxCount >= 9 && mostFrequent !== '?') {
          setCurrentLetter(mostFrequent);
          setConfidence(Math.round(conf * 100));
          
          // Debounce adding to sentence (simulated by just waiting 1.5 sec since last add)
          if (Date.now() - lastAddRef.current > 1500) {
            // Note: the prompt says "if no confident letter for 1.5 seconds, add a space"
            // Wait, we need to add the letter to the sentence first!
            // The prompt says "Pause detection: if no confident letter for 1.5s, add a space"
            // So we just update the current letter. Let's add a button to "Capture" or do it automatically?
            // "Show building sentence at the TOP... Pause detection: if no confident letter for 1.5s add space."
            // Let's add letters automatically if they are solid for 1 second.
            // Actually, the simplest is a "Capture Letter" button, or we just auto-add if it changes.
            // I'll auto-add it if it's the first solid letter, and reset timer.
            const lastChar = sentenceRef.current.slice(-1);
            if (mostFrequent !== lastChar || Date.now() - lastAddRef.current > 2000) {
              sentenceRef.current += mostFrequent;
              setSentence(sentenceRef.current);
              lastAddRef.current = Date.now();
            }
          }
        } else {
          setCurrentLetter('?');
          setConfidence(0);
        }

      } else {
        setHandDetected(false);
        setCurrentLetter('');
        setConfidence(0);
        historyRef.current = [];

        // If no hand for 1.5s, add space if last char isn't already space
        if (Date.now() - lastAddRef.current > 1500 && sentenceRef.current.length > 0 && !sentenceRef.current.endsWith(' ')) {
          sentenceRef.current += ' ';
          setSentence(sentenceRef.current);
          lastAddRef.current = Date.now();
        }
      }
      canvasCtx.restore();
    });

    handsRef.current = hands;

    // 2. Initialize Camera
    if (videoRef.current) {
      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => {
          if (handsRef.current) {
            await handsRef.current.send({ image: videoRef.current });
          }
          if (isInitializing) setIsInitializing(false);
        },
        width: 640,
        height: 480
      });
      camera.start();
      cameraRef.current = camera;
    }

    return () => {
      if (cameraRef.current) cameraRef.current.stop();
      if (handsRef.current) handsRef.current.close();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSendText = () => {
    if (sentence.trim()) {
      onSendText(sentence.trim());
    }
    onClose();
  };

  const handleSendAudio = () => {
    if (sentence.trim()) {
      onSendAudio(sentence.trim());
    }
    onClose();
  };

  const handleClear = () => {
    sentenceRef.current = '';
    setSentence('');
    historyRef.current = [];
  };

  const handleBackspace = () => {
    if (sentenceRef.current.length > 0) {
      sentenceRef.current = sentenceRef.current.slice(0, -1);
      setSentence(sentenceRef.current);
    }
  };

  // Confidence bar color
  const confColor = confidence > 80 ? 'bg-green-500' : confidence > 50 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="fixed inset-0 z-50 bg-[#000000] flex flex-col">
      {/* Header */}
      <div className="p-4 bg-[#202c33] flex justify-between items-center text-white border-b border-[#222d34]">
        <h2 className="text-xl font-bold flex items-center">
          <CameraIcon className="mr-2" /> Show your hand to the camera
        </h2>
        <button onClick={onClose} className="p-2 hover:bg-[#2a3942] rounded-full transition-colors">
          <X />
        </button>
      </div>

      {/* Main Area */}
      <div className="flex-1 relative flex flex-col items-center justify-center bg-[#0b141a] overflow-hidden">
        
        {/* Sentence Display at TOP */}
        <div className="absolute top-8 left-0 w-full text-center z-10 px-4">
          <div className="bg-[#202c33]/90 p-4 rounded-xl inline-block min-w-[400px] border border-[#2a3942] shadow-2xl">
            <p className="text-[#8696a0] text-sm mb-1 uppercase tracking-wider font-bold">Building Sentence</p>
            <p className="text-3xl text-white font-bold h-10 tracking-widest">
              {sentence}<span className="animate-pulse text-[#00a884]">_</span>
            </p>
          </div>
        </div>

        {/* Video & Canvas Container */}
        <div className={`relative rounded-xl overflow-hidden border-4 transition-colors duration-300 ${
          handDetected ? 'border-[#00a884] shadow-[0_0_30px_rgba(0,168,132,0.3)]' : 'border-[#ef4444]'
        }`}>
          <video ref={videoRef} className="hidden" playsInline muted />
          <canvas 
            ref={canvasRef} 
            width={640} 
            height={480}
            className="w-full max-w-[800px] aspect-video object-cover bg-gray-900"
          />
          
          {isInitializing && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0b141a]/90 text-white flex-col z-20">
              <div className="w-12 h-12 border-4 border-t-[#00a884] border-r-[#00a884] border-b-[#2a3942] border-l-[#2a3942] rounded-full animate-spin mb-4"></div>
              <p className="font-semibold text-lg">Loading Camera & Models...</p>
            </div>
          )}

          {/* Current Letter Overlay - Huge in Center */}
          {handDetected && currentLetter && currentLetter !== '?' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
              <span className="text-[140px] font-bold text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] leading-none">
                {currentLetter}
              </span>
              
              {/* Confidence Bar */}
              <div className="w-48 h-3 bg-gray-800 rounded-full mt-4 overflow-hidden border border-gray-600">
                <div className={`h-full transition-all duration-300 ${confColor}`} style={{ width: `${confidence}%` }}></div>
              </div>
              <span className="text-white font-bold mt-1 text-lg drop-shadow-md">{confidence}%</span>
              
              {/* Gesture Hint */}
              <div className="mt-8 bg-black/60 px-6 py-2 rounded-full border border-gray-500/50 backdrop-blur-sm">
                <p className="text-xl text-[#00a884] font-semibold">{GESTURE_HINTS[currentLetter]}</p>
              </div>
            </div>
          )}
        </div>

        {/* Controls at BOTTOM */}
        <div className="absolute bottom-8 flex justify-center space-x-6 w-full px-4">
          <button 
            onClick={handleClear}
            className="flex items-center bg-[#202c33] hover:bg-[#2a3942] text-[#ef4444] py-3 px-6 rounded-xl font-bold shadow-lg transition-colors border border-[#2a3942]"
            title="Clear all text"
          >
            <Trash2 className="mr-2" size={20} /> Clear
          </button>
          <button 
            onClick={handleBackspace}
            className="flex items-center bg-[#202c33] hover:bg-[#2a3942] text-white py-3 px-6 rounded-xl font-bold shadow-lg transition-colors border border-[#2a3942]"
            title="Remove last letter"
          >
            <Delete className="mr-2" size={20} /> Backspace
          </button>
          <button 
            onClick={handleSendText}
            className="flex items-center bg-[#00a884] hover:bg-[#008f6f] text-white py-3 px-8 rounded-xl font-bold shadow-lg transition-colors text-lg"
          >
            <Send className="mr-2" size={22} /> Send as Text
          </button>
          <button 
            onClick={handleSendAudio}
            className="flex items-center bg-[#53bdeb] hover:bg-[#34a7db] text-white py-3 px-8 rounded-xl font-bold shadow-lg transition-colors text-lg"
          >
            <Volume2 className="mr-2" size={22} /> Send as Audio
          </button>
        </div>

      </div>
    </div>
  );
}
