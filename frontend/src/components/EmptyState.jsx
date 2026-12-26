import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'Nothing here yet', description = '', action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy/20 bg-white/60 px-6 py-14 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-navy/5 text-navy/50">
        <Inbox size={26} />
      </span>
      <h3 className="text-xl font-semibold text-navy">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-charcoal/65">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
