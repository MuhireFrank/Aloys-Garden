import { CalendarCheck, CheckCircle2, Clock, Mail, BedDouble, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { dashboardAPI } from '../services/endpoints.js';
import { bookingTypeLabel, formatDate } from '../utils/format.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

const CARDS = [
  { key: 'totalBookingRequests', label: 'Total booking requests', icon: CalendarCheck, tone: 'bg-navy/5 text-navy' },
  { key: 'pendingRequests', label: 'Pending requests', icon: Clock, tone: 'bg-amber-100 text-amber-800' },
  { key: 'confirmedReservations', label: 'Confirmed reservations', icon: CheckCircle2, tone: 'bg-emerald-100 text-emerald-800' },
  { key: 'completedBookings', label: 'Completed bookings', icon: CheckCircle2, tone: 'bg-sky-100 text-sky-800' },
  { key: 'upcomingAppointments', label: 'Upcoming appointments', icon: CalendarCheck, tone: 'bg-gold/20 text-navy' },
  { key: 'unreadContactMessages', label: 'Unread contact messages', icon: Mail, tone: 'bg-navy/10 text-navy' },
];

export default function Dashboard() {
  const { data, loading, error, reload } = useAsyncData(() => dashboardAPI.stats(), []);
  if (loading) return <LoadingSpinner label="Loading dashboard…" />;
  if (error || !data) return <EmptyState title="Unable to load statistics" description={error} action={<button type="button" onClick={reload} className="btn-primary">Retry</button>} />;

  const { stats, charts, recentBookings, recentMessages } = data;
  const statusRows = charts.byStatus || [];
  const typeRows = charts.byType || [];
  const maxStatus = Math.max(1, ...statusRows.map((r) => r.count));
  const maxType = Math.max(1, ...typeRows.map((r) => r.count));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-navy">Overview</h2>
        <p className="mt-1 text-sm text-charcoal/60">Live figures from your database.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CARDS.map(({ key, label, icon: Icon, tone }) => (
          <div key={key} className="card flex items-center justify-between p-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-charcoal/55">{label}</p>
              <p className="mt-2 text-3xl font-semibold text-navy">{stats[key] ?? 0}</p>
            </div>
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}>
              <Icon size={22} />
            </span>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-navy">Bookings by status</h3>
            <BedDouble size={18} className="text-gold" />
          </div>
          {statusRows.length ? (
            <div className="mt-6 space-y-4">
              {statusRows.map((row) => (
                <div key={row._id}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="text-charcoal/75">{row._id}</span>
                    <span className="font-semibold text-navy">{row.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-navy/10">
                    <div className="h-full rounded-full bg-navy" style={{ width: `${(row.count / maxStatus) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 text-sm text-charcoal/55">No bookings recorded yet.</p>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-navy">Bookings by type</h3>
          </div>
          {typeRows.length ? (
            <div className="mt-6 space-y-4">
              {typeRows.map((row) => (
                <div key={row._id}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="text-charcoal/75">{bookingTypeLabel(row._id)}</span>
                    <span className="font-semibold text-navy">{row.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gold/20">
                    <div className="h-full rounded-full bg-gold" style={{ width: `${(row.count / maxType) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 text-sm text-charcoal/55">No bookings recorded yet.</p>
          )}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-navy/10 p-6">
          <h3 className="text-lg font-semibold text-navy">Recent booking requests</h3>
          <Link to="/admin/bookings" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:text-gold">
            Manage all <ArrowRight size={15} />
          </Link>
        </div>
        {recentBookings.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-ivory/70 text-xs uppercase tracking-wider text-charcoal/55">
                <tr>
                  <th className="px-6 py-3">Reference</th>
                  <th className="px-6 py-3">Guest</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/10">
                {recentBookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-ivory/40">
                    <td className="px-6 py-3.5 font-mono text-xs font-semibold text-navy">{booking.reference}</td>
                    <td className="px-6 py-3.5">{booking.customerName}</td>
                    <td className="px-6 py-3.5 text-charcoal/70">{bookingTypeLabel(booking.bookingType)}</td>
                    <td className="px-6 py-3.5 text-charcoal/70">{formatDate(booking.appointmentDate)}</td>
                    <td className="px-6 py-3.5"><StatusBadge status={booking.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6"><EmptyState title="No booking requests yet" description="Submitted requests will appear here." /></div>
        )}
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-navy/10 p-6">
          <h3 className="text-lg font-semibold text-navy">Recent messages</h3>
          <Link to="/admin/messages" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:text-gold">
            View messages <ArrowRight size={15} />
          </Link>
        </div>
        {recentMessages.length ? (
          <ul className="divide-y divide-navy/10">
            {recentMessages.map((msg) => (
              <li key={msg._id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-sm">
                <div>
                  <p className="font-semibold text-navy">{msg.subject} {!msg.read && <span className="ml-1 rounded-full bg-gold px-2 py-0.5 text-[10px] text-navy-dark">New</span>}</p>
                  <p className="text-xs text-charcoal/60">{msg.name} · {formatDate(msg.createdAt)}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${msg.read ? 'bg-stone-100 text-stone-600' : 'bg-amber-100 text-amber-900'}`}>
                  {msg.read ? 'Read' : 'Unread'}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-6"><EmptyState title="No messages yet" description="Messages sent through the contact form will appear here." /></div>
        )}
      </div>
    </div>
  );
}
