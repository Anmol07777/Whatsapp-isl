import { useState, useRef } from 'react';
import { Mic, Square, Send } from 'lucide-react';

export default function AudioRecorder({ onSendAudio }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone", err);
      alert("Could not access microphone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      // Stop all tracks to turn off the microphone light
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleSend = () => {
    if (audioUrl) {
      onSendAudio(audioUrl);
      setAudioUrl(null);
    }
  };

  const handleCancel = () => {
    setAudioUrl(null);
  };

  if (audioUrl) {
    return (
      <div className="flex items-center space-x-2 bg-gray-800 p-2 rounded-lg flex-1">
        <audio src={audioUrl} controls className="h-8 flex-1" />
        <button onClick={handleSend} className="p-2 bg-green-500 rounded-full text-white">
          <Send size={18} />
        </button>
        <button onClick={handleCancel} className="p-2 bg-red-500 rounded-full text-white">
          <Square size={18} />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={isRecording ? stopRecording : startRecording}
      className={`p-3 rounded-full text-white transition-colors ${
        isRecording ? 'bg-red-500 animate-pulse' : 'bg-gray-700 hover:bg-gray-600'
      }`}
      title={isRecording ? "Stop Recording" : "Record Audio"}
    >
      {isRecording ? <Square size={20} /> : <Mic size={20} />}
    </button>
  );
}
