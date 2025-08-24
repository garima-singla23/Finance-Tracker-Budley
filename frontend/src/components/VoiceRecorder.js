import React, { useState, useRef } from 'react';

let audioChunks = [];
const VoiceRecorder = ({ onTranscribe }) => {
  const [recording, setRecording] = useState(false);
  const [fallbackText, setFallbackText] = useState('');
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = (e) => {
      chunksRef.current.push(e.data);
    };

    mediaRecorder.onstop = async () => {
  const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });

  console.log("🎤 Blob size:", audioBlob.size, "type:", audioBlob.type);

  const formData = new FormData();
  formData.append("file", audioBlob, "recording.webm");

  try {
    const res = await fetch("http://localhost:8000/transcribe", {
      method: "POST",
      body: formData, // Let browser set Content-Type
    });

    const data = await res.json();
    console.log("📝 Transcription API response:", data);

    if (data.transcript) {
      console.log("User said:", data.transcript);
    } else {
      console.error("Transcription failed.");
    }
  } catch (err) {
    console.error("Error:", err);
  }

  chunksRef.current=[];
};

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start();
    setRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const handleTextSubmit = () => {
    if (fallbackText.trim()) {
      onTranscribe(fallbackText.trim());
      speak(fallbackText.trim());
      setFallbackText('');
    }
  };

  return (
    <div>
      <p>Status: {recording ? 'Recording...' : 'Idle'}</p>
      <button onClick={startRecording} disabled={recording}>🎙️ Start</button>
      <button onClick={stopRecording} disabled={!recording}>⏹️ Stop</button>

      <hr />
      <h4>Fallback Text Input</h4>
      <input
        type="text"
        value={fallbackText}
        onChange={(e) => setFallbackText(e.target.value)}
        placeholder="Type command if voice fails"
      />
      <button onClick={handleTextSubmit}>Submit</button>
    </div>
  );
};

export default VoiceRecorder;


