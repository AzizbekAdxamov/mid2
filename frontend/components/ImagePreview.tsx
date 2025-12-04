'use client';

interface Props {
  image?: string;
  prompt?: string;
  model?: string;
  loading: boolean;
}

export default function ImagePreview({ image, prompt, model, loading }: Props) {
  const download = () => {
    if (!image) return;
    const link = document.createElement('a');
    link.href = image;
    link.download = 'voice-to-image.png';
    link.click();
  };

  return (
    <div className="glass rounded-2xl p-4 text-sm w-full flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-lg font-semibold">Image Preview</p>
        {model && <span className="text-xs px-3 py-1 rounded-full bg-indigo-500 text-white">{model}</span>}
      </div>
      {prompt && (
        <div className="bg-slate-900/40 rounded-lg p-3 text-xs text-slate-200">
          <p className="font-semibold text-slate-100 mb-1">Prompt used:</p>
          <p>{prompt}</p>
        </div>
      )}
      <div className="border border-white/10 rounded-xl min-h-[320px] flex items-center justify-center bg-slate-900/50">
        {loading && <div className="animate-spin h-12 w-12 border-4 border-white/30 border-t-indigo-400 rounded-full" />}
        {!loading && !image && <p className="text-slate-400">Awaiting generation...</p>}
        {!loading && image && (
          <img src={image} alt="Generated artwork" className="rounded-xl max-h-[360px] shadow-2xl" />
        )}
      </div>
      <div className="flex gap-3">
        <button
          className="px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white transition disabled:opacity-60"
          disabled={!image}
          onClick={download}
        >
          Download Image
        </button>
      </div>
    </div>
  );
}
