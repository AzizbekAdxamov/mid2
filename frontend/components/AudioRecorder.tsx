'use client';

import { useEffect, useRef, useState } from 'react';

interface Props {
  onAudioReady: (blob: Blob) => void;
}

export default function AudioRecorder({ onAudioReady }: Props) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [recording, setRecording] = useState(false);
  const [available, setAvailable] = useState(true);
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setAvailable(false);
    }
  }, []);

  const startRecording = async () => {
    if (!available) return;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    const chunks: BlobPart[] = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'audio/webm' });
      onAudioReady(blob);
      stream.getTracks().forEach((track) => track.stop());
    };

    recorder.start();
    mediaRecorderRef.current = recorder;
    setRecording(true);
    setCountdown(15);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null) return prev;
        if (prev <= 1) {
          stopRecording();
          clearInterval(timer);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
    setCountdown(null);
  };

  return (
    <div className="glass rounded-2xl p-4 text-sm w-full">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-lg font-semibold">Audio Recorder</p>
          <p className="text-xs text-slate-300">
            Record directly in the browser (max 15 seconds).
          </p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs ${recording ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'}`}
        >
          {recording ? 'Recording' : 'Idle'}
        </span>
      </div>
      <div className="flex gap-3 items-center">
        <button
          className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition"
          onClick={recording ? stopRecording : startRecording}
          disabled={!available}
        >
          {recording ? 'Stop' : 'Start'}
        </button>
        {!available && <p className="text-xs text-rose-200">Recording is unavailable in this browser.</p>}
        {recording && countdown !== null && (
          <p className="text-xs text-slate-200">Auto stopping in {countdown}s</p>
        )}
      </div>
    </div>
  );
}
