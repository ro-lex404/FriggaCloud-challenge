const SEVERITY_STYLES = {
  SEV1: 'bg-red-500/15 text-red-400 border-red-500/30',
  SEV2: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  SEV3: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  SEV4: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
};

const STATUS_STYLES = {
  Open: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Investigating: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Mitigated: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  Resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

export function SeverityBadge({ severity }) {
  const style = SEVERITY_STYLES[severity] || 'bg-slate-700 text-slate-300 border-slate-600';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded border ${style}`}>
      {severity}
    </span>
  );
}

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-700 text-slate-300 border-slate-600';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border ${style}`}>
      {status}
    </span>
  );
}
