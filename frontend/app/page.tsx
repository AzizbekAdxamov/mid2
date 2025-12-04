'use client';

import { useMemo, useState } from 'react';
import AudioRecorder from '../components/AudioRecorder';
import LogsPanel from '../components/LogsPanel';
import ImagePreview from '../components/ImagePreview';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';

interface PipelineResponse {
  transcript: string;
  prompt: string;
  image: string;
  model: string;
  provider: string;
}

export default function Home() {
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [uploadName, setUploadName] = useState('recording.webm');
  const [model, setModel] = useState('dall-e-3');
  const [logs, setLogs] = useState<{ label: string; value: string }[]>([]);
  const [result, setResult] = useState<PipelineResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addLog = (label: string, value: string) => {
    setLogs((prev) => [...prev, { label, value }]);
  };

  const resetSession = () => {
    setLogs([]);
    setResult(null);
    setError(null);
  };

  const handleAudioReady = (blob: Blob) => {
    setAudioBlob(blob);
    setUploadName('recording.webm');
    resetSession();
    addLog('AUDIO READY', `Captured ${Math.round(blob.size / 1024)}kb from recorder.`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAudioBlob(file);
    setUploadName(file.name);
    resetSession();
    addLog('AUDIO READY', `Loaded file: ${file.name} (${Math.round(file.size / 1024)}kb)`);
  };

  const runPipeline = async () => {
    if (!audioBlob) {
      setError('Please record or upload an audio file first.');
      return;
    }
    setLoading(true);
    setError(null);
    setLogs([]);
    addLog('REQUEST', 'Sending audio to backend agent...');

    try {
      const form = new FormData();
      form.append('audio', audioBlob, uploadName);
      form.append('model', model);

      const response = await fetch(`${API_BASE}/api/upload-audio`, {
        method: 'POST',
        body: form
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message);
      }

      const data: PipelineResponse = await response.json();
      setResult(data);
      addLog('TRANSCRIPT', data.transcript);
      addLog('PROMPT', data.prompt);
      addLog('MODEL', `${data.model} via ${data.provider}`);
      addLog('IMAGE', 'Generated successfully.');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Unexpected error');
      addLog('ERROR', err.message || 'Unexpected error');
    } finally {
      setLoading(false);
    }
  };

  const retry = () => {
    if (audioBlob) {
      runPipeline();
    }
  };

  const disabled = useMemo(() => loading, [loading]);

  return (
    <main className="max-w-6xl mx-auto py-10 px-4 md:px-8 space-y-6">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-3xl font-bold">Voice → Image Studio</p>
          <p className="text-slate-300">Complete pipeline: audio capture, transcript, LLM prompt, and image generation.</p>
        </div>
        <div className="flex gap-2 text-xs text-slate-200">
          <span className="px-3 py-1 rounded-full bg-emerald-500 text-white">Async</span>
          <span className="px-3 py-1 rounded-full bg-indigo-500 text-white">App Router</span>
          <span className="px-3 py-1 rounded-full bg-sky-500 text-white">Express API</span>
        </div>
      </header>

      <section className="grid md:grid-cols-5 gap-4">
        <div className="md:col-span-3 space-y-4">
          <AudioRecorder onAudioReady={handleAudioReady} />
          <div className="glass rounded-2xl p-4 text-sm space-y-3">
            <p className="text-lg font-semibold">Upload Audio</p>
            <input
              type="file"
              accept="audio/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-slate-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-600"
            />
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="text-xs uppercase text-slate-400">Image Model</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="mt-1 bg-slate-900/60 border border-white/10 rounded-lg px-3 py-2 text-white"
                >
                  <option value="dall-e-3">DALL·E 3 (OpenAI)</option>
                  <option value="dall-e-2">DALL·E 2 (OpenAI)</option>
                  <option value="sdxl">Stable Diffusion XL</option>
                </select>
              </div>
              <div className="flex gap-2 mt-6">
                <button
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition"
                  onClick={runPipeline}
                  disabled={disabled}
                >
                  {loading ? 'Processing...' : 'Generate Image'}
                </button>
                <button
                  className="px-4 py-2 rounded-lg bg-slate-800 text-white border border-white/10 hover:bg-slate-700"
                  onClick={retry}
                  disabled={!audioBlob || loading}
                >
                  Retry
                </button>
              </div>
            </div>
            {error && <p className="text-rose-300 text-sm">{error}</p>}
          </div>
          <LogsPanel logs={logs} />
        </div>
        <div className="md:col-span-2 space-y-4">
          <ImagePreview image={result?.image} prompt={result?.prompt} model={result?.model} loading={loading} />
        </div>
      </section>
    </main>
  );
}
