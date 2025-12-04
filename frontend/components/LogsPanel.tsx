'use client';

interface LogEntry {
  label: string;
  value: string;
}

interface Props {
  logs: LogEntry[];
}

export default function LogsPanel({ logs }: Props) {
  return (
    <div className="glass rounded-2xl p-4 space-y-2 text-sm w-full">
      <div className="flex items-center justify-between">
        <p className="text-lg font-semibold">Pipeline Logs</p>
        <span className="text-xs text-slate-300">(Console also captures structured logs)</span>
      </div>
      {logs.length === 0 && <p className="text-slate-300">Waiting for input...</p>}
      <ol className="space-y-3 list-decimal list-inside">
        {logs.map((log, idx) => (
          <li key={idx} className="space-y-1">
            <p className="uppercase tracking-wide text-xs text-blue-200">{log.label}</p>
            <p className="text-slate-100 whitespace-pre-wrap break-words">{log.value}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
