import { ExternalLink } from 'lucide-react';

export default function SourceBadge({ sourceName, sourceUrl, lastVerifiedDate }) {
  if (!sourceUrl) return null;
  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 text-xs text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg">
      <a
        href={sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-semibold text-blue-900 hover:text-amber-700 underline decoration-blue-900/30"
      >
        Source: {sourceName}
        <ExternalLink className="w-3 h-3 shrink-0" />
      </a>
      {lastVerifiedDate && (
        <span className="text-[11px] text-slate-500">· Verified {lastVerifiedDate}</span>
      )}
    </div>
  );
}
