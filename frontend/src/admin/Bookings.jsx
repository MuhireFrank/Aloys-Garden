import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Check, Eye, Loader2, Search, Trash2, XCircle } from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { useToast } from '../context/ToastContext.jsx';
import { bookingAPI } from '../services/endpoints.js';
import { BOOKING_STATUSES, BOOKING_TYPES, bookingTypeLabel, formatDate } from '../utils/format.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

const STATUS_ACTIONS = ['Confirmed', 'Completed', 'Rejected', 'Cancelled'];

export default function Bookings() {
  const { notify } = useToast();
  const [filters, setFilters] = useState({ search: '', status: '', bookingType: '', dateFrom: '', dateTo: '', page: 1 });
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [view, setView] = useState('list');

  const query = useMemo(() => {
    const params = { page: filters.page, limit: 20 };
    Object.entries(filters).forEach(([key, value]) => {
      if (value && key !== 'page') params[key] = value;
    });
    return params;
  }, [filters]);

  const { data, loading, error, reload } = useAsyncData(() => bookingAPI.list(query), [query]);
  const bookings = data?.bookings || [];
  const pagination = data?.pagination || { total: 0, page: 1, pages: 1 };

  useEffect(() => {
    if (selected) setNotes(selected.internalNotes || '');
  }, [selected]);

  const changeStatus = async (booking, status) => {
    setBusy(true);
    try {
      const result = await bookingAPI.updateStatus(booking._id, status);
      notify(result.message || `Booking marked as ${status}.`, 'success');
      setSelected((prev) => (prev && prev._id === booking._id ? { ...prev, status } : prev));
      await reload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const saveNotes = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      await bookingAPI.updateNotes(selected._id, notes);
      setSelected((prev) => ({ ...prev, internalNotes: notes }));
      notify('Internal notes saved.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await bookingAPI.remove(deleteTarget._id);
      notify('Booking deleted.', 'success');
      setDeleteTarget(null);
      setSelected(null);
      await reload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const setField = (key, value) => setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-navy">Booking Management</h2>
          <p className="mt-1 text-sm text-charcoal/60">Review requests, confirm reservations and manage notes.</p>
        </div>
        <div className="flex rounded-full border border-navy/15 bg-white p-1 text-xs font-semibold">
          <button type="button" onClick={() => setView('list')} className={`rounded-full px-4 py-2 ${view === 'list' ? 'bg-navy text-white' : 'text-navy/70'}`}>List</button>
          <button type="button" onClick={() => setView('calendar')} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 ${view === 'calendar' ? 'bg-navy text-white' : 'text-navy/70'}`}>
            <CalendarDays size={14} /> Calendar
          </button>
        </div>
      </div>

      {view === 'list' && (
        <>
          <div className="card grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40" />
              <input
                className="input-field pl-10"
                placeholder="Search name, reference or email"
                value={filters.search}
                onChange={(e) => setField('search', e.target.value)}
                aria-label="Search bookings"
              />
            </div>
            <select className="input-field" value={filters.status} onChange={(e) => setField('status', e.target.value)} aria-label="Filter by status">
              <option value="">All statuses</option>
              {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className="input-field" value={filters.bookingType} onChange={(e) => setField('bookingType', e.target.value)} aria-label="Filter by type">
              <option value="">All types</option>
              {BOOKING_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <input type="date" className="input-field" value={filters.dateFrom} onChange={(e) => setField('dateFrom', e.target.value)} aria-label="Date from" />
            <input type="date" className="input-field" value={filters.dateTo} onChange={(e) => setField('dateTo', e.target.value)} aria-label="Date to" />
          </div>

          {loading && <LoadingSpinner label="Loading bookings…" />}
          {!loading && error && <EmptyState title="Unable to load bookings" description={error} action={<button type="button" onClick={reload} className="btn-primary">Retry</button>} />}
          {!loading && !error && (bookings.length ? (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="bg-ivory/70 text-xs uppercase tracking-wider text-charcoal/55">
                    <tr>
                      <th className="px-5 py-3.5">Reference</th>
                      <th className="px-5 py-3.5">Guest</th>
                      <th className="px-5 py-3.5">Type</th>
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5">Guests</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy/10">
                    {bookings.map((booking) => (
                      <tr key={booking._id} className="hover:bg-ivory/40">
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-navy">{booking.reference}</td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-charcoal">{booking.customerName}</p>
                          <p className="text-xs text-charcoal/55">{booking.email}</p>
                        </td>
                        <td className="px-5 py-3.5 text-charcoal/75">
                          {bookingTypeLabel(booking.bookingType)}
                          {booking.room?.name && <span className="block text-xs text-charcoal/50">{booking.room.name}</span>}
                        </td>
                        <td className="px-5 py-3.5 text-charcoal/75">
                          {formatDate(booking.appointmentDate)}
                          {booking.appointmentTime && <span className="block text-xs text-charcoal/50">{booking.appointmentTime}</span>}
                        </td>
                        <td className="px-5 py-3.5">{booking.guests}</td>
                        <td className="px-5 py-3.5"><StatusBadge status={booking.status} /></td>
                        <td className="px-5 py-3.5 text-right">
                          <button type="button" onClick={() => setSelected(booking)} className="inline-flex items-center gap-1.5 rounded-full border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white">
                            <Eye size={14} /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {pagination.pages > 1 && (
                <div className="flex items-center justify-between border-t border-navy/10 px-5 py-4 text-sm">
                  <span className="text-charcoal/60">{pagination.total} bookings · Page {pagination.page} of {pagination.pages}</span>
                  <div className="flex gap-2">
                    <button type="button" disabled={pagination.page <= 1} onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))} className="btn-outline px-4 py-1.5 text-xs">Previous</button>
                    <button type="button" disabled={pagination.page >= pagination.pages} onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))} className="btn-outline px-4 py-1.5 text-xs">Next</button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <EmptyState title="No bookings match your filters" description="Try clearing filters or check back after new requests arrive." />
          ))}
        </>
      )}

      {view === 'calendar' && <BookingsCalendar reloadKey={data} />}

      <Modal open={Boolean(selected)} title={selected ? `Booking ${selected.reference}` : ''} onClose={() => setSelected(null)} wide>
        {selected && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StatusBadge status={selected.status} />
              <span className="text-xs text-charcoal/55">Submitted {formatDate(selected.createdAt)}</span>
            </div>
            <div className="grid gap-4 rounded-xl border border-navy/10 bg-ivory/60 p-5 text-sm sm:grid-cols-2">
              {[
                ['Customer', selected.customerName],
                ['Email', selected.email],
                ['Phone', selected.phone],
                ['Booking type', bookingTypeLabel(selected.bookingType)],
                ['Room', selected.room?.name || '—'],
                ['Guests', selected.guests],
                ['Appointment date', formatDate(selected.appointmentDate)],
                ['Time', selected.appointmentTime || 'Flexible'],
                ...(selected.checkInDate ? [['Check-in', formatDate(selected.checkInDate)], ['Check-out', formatDate(selected.checkOutDate)]] : []),
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-navy/60">{label}</p>
                  <p className="mt-1 break-words text-charcoal">{value || '—'}</p>
                </div>
              ))}
            </div>
            {selected.specialRequests && (
              <div>
                <p className="input-label">Special requests</p>
                <p className="rounded-xl border border-navy/10 bg-white p-4 text-sm text-charcoal/80">{selected.specialRequests}</p>
              </div>
            )}
            <div>
              <label className="input-label" htmlFor="internal-notes">Internal notes (visible to administrators only)</label>
              <textarea id="internal-notes" rows="3" className="input-field" value={notes} onChange={(e) => setNotes(e.target.value)} />
              <button type="button" onClick={saveNotes} disabled={busy} className="btn-outline mt-2 px-4 py-2 text-xs">Save Notes</button>
            </div>
            <div className="border-t border-navy/10 pt-5">
              <p className="input-label">Update status</p>
              <div className="flex flex-wrap gap-2">
                {STATUS_ACTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    disabled={busy || selected.status === status}
                    onClick={() => changeStatus(selected, status)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-45 ${
                      status === 'Confirmed'
                        ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                        : status === 'Completed'
                        ? 'bg-sky-700 text-white hover:bg-sky-800'
                        : status === 'Rejected' || status === 'Cancelled'
                        ? 'border border-red-200 bg-red-50 text-red-800 hover:bg-red-100'
                        : 'btn-outline'
                    }`}
                  >
                    {status === 'Confirmed' && <Check size={14} />}
                    {(status === 'Rejected' || status === 'Cancelled') && <XCircle size={14} />}
                    {status}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end border-t border-navy/10 pt-4">
              <button type="button" onClick={() => setDeleteTarget(selected)} className="btn-danger inline-flex items-center gap-1.5 text-xs">
                <Trash2 size={15} /> Delete booking
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete booking?"
        message={`This will permanently remove booking ${deleteTarget?.reference || ''}. This action cannot be undone.`}
        confirmLabel="Delete booking"
        danger
        loading={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

function BookingsCalendar({ reloadKey }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const { data, loading } = useAsyncData(() => bookingAPI.list({ status: 'Confirmed', limit: 100 }), [reloadKey]);

  const bookings = data?.bookings || [];
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const byDay = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      const d = new Date(b.appointmentDate);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const key = d.getDate();
        map[key] = map[key] || [];
        map[key].push(b);
      }
    });
    return map;
  }, [bookings, year, month]);

  const cells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="card p-6">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl font-semibold text-navy">
          {cursor.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
        </h3>
        <div className="flex gap-2">
          <button type="button" className="btn-outline px-4 py-1.5 text-xs" onClick={() => setCursor(new Date(year, month - 1, 1))}>Previous</button>
          <button type="button" className="btn-outline px-4 py-1.5 text-xs" onClick={() => setCursor(new Date(year, month + 1, 1))}>Next</button>
        </div>
      </div>
      {loading ? <LoadingSpinner label="Loading calendar…" /> : (
        <>
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold uppercase tracking-wider text-charcoal/50">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="py-2">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {cells.map((day, index) => (
              <div key={index} className={`min-h-[88px] rounded-xl border p-2 text-left ${day ? 'border-navy/10 bg-ivory/40' : 'border-transparent'}`}>
                {day && (
                  <>
                    <p className="text-xs font-semibold text-navy/70">{day}</p>
                    {(byDay[day] || []).slice(0, 2).map((b) => (
                      <p key={b._id} className="mt-1 truncate rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-900" title={`${b.customerName} · ${b.reference}`}>
                        {b.customerName}
                      </p>
                    ))}
                    {(byDay[day] || []).length > 2 && (
                      <p className="mt-1 text-[10px] text-charcoal/50">+{(byDay[day] || []).length - 2} more</p>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-charcoal/55">Showing confirmed reservations for the selected month.</p>
        </>
      )}
    </div>
  );
}
