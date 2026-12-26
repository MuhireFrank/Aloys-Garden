import { useState } from 'react';
import { CheckCheck, Trash2 } from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { useToast } from '../context/ToastContext.jsx';
import { contactAPI } from '../services/endpoints.js';
import { formatDate } from '../utils/format.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Messages() {
  const { notify } = useToast();
  const { data, loading, error, reload } = useAsyncData(() => contactAPI.list({ limit: 100 }), []);
  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const messages = data?.messages || [];

  const markRead = async (msg, read) => {
    try {
      await contactAPI.markRead(msg._id, read);
      setSelected((prev) => (prev && prev._id === msg._id ? { ...prev, read } : prev));
      await reload();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await contactAPI.remove(deleteTarget._id);
      notify('Message deleted.', 'success');
      setDeleteTarget(null);
      setSelected(null);
      await reload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-navy">Contact Messages</h2>
        <p className="mt-1 text-sm text-charcoal/60">Messages submitted through the public contact form.</p>
      </div>

      {loading && <LoadingSpinner label="Loading messages…" />}
      {!loading && error && <EmptyState title="Unable to load messages" description={error} action={<button type="button" onClick={reload} className="btn-primary">Retry</button>} />}
      {!loading && !error && (messages.length ? (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="card divide-y divide-navy/10 overflow-hidden">
            {messages.map((msg) => (
              <button
                key={msg._id}
                type="button"
                onClick={() => setSelected(msg)}
                className={`flex w-full items-start justify-between gap-3 p-5 text-left transition-colors hover:bg-ivory/60 ${selected?._id === msg._id ? 'bg-navy/5' : ''}`}
              >
                <div>
                  <p className="text-sm font-semibold text-navy">{msg.subject}</p>
                  <p className="mt-1 text-xs text-charcoal/60">{msg.name} · {msg.email}</p>
                  <p className="mt-1 line-clamp-1 text-xs text-charcoal/50">{msg.message}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${msg.read ? 'bg-stone-100 text-stone-600' : 'bg-gold/30 text-navy'}`}>
                    {msg.read ? 'Read' : 'Unread'}
                  </span>
                  <span className="text-[10px] text-charcoal/45">{formatDate(msg.createdAt)}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="card h-fit p-6">
            {selected ? (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-navy/10 pb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-navy">{selected.subject}</h3>
                    <p className="mt-1 text-xs text-charcoal/55">{formatDate(selected.createdAt)}</p>
                  </div>
                  <button type="button" onClick={() => { setDeleteTarget(selected); }} aria-label="Delete message" className="text-red-700 hover:text-red-900">
                    <Trash2 size={18} />
                  </button>
                </div>
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-navy/60">Name</dt><dd>{selected.name}</dd></div>
                  <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-navy/60">Email</dt><dd><a href={`mailto:${selected.email}`} className="hover:text-gold">{selected.email}</a></dd></div>
                  {selected.phone && <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-navy/60">Phone</dt><dd>{selected.phone}</dd></div>}
                </dl>
                <div>
                  <p className="input-label">Message</p>
                  <p className="whitespace-pre-line rounded-xl border border-navy/10 bg-ivory/60 p-4 text-sm leading-relaxed text-charcoal/80">{selected.message}</p>
                </div>
                <div className="flex flex-wrap gap-2 border-t border-navy/10 pt-4">
                  <button type="button" onClick={() => markRead(selected, !selected.read)} className="btn-outline px-4 py-2 text-xs">
                    <CheckCheck size={15} /> Mark as {selected.read ? 'Unread' : 'Read'}
                  </button>
                  <a href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`} className="btn-primary px-4 py-2 text-xs">
                    Reply by Email
                  </a>
                </div>
              </div>
            ) : (
              <EmptyState title="Select a message" description="Choose a message from the list to read its full content." />
            )}
          </div>
        </div>
      ) : (
        <EmptyState title="No contact messages yet" description="Messages submitted through the contact form will appear here." />
      ))}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete message?"
        message="This message will be permanently removed."
        confirmLabel="Delete"
        danger
        loading={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
