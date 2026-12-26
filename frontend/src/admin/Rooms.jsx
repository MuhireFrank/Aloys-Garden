import { useState } from 'react';
import { Loader2, Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { useToast } from '../context/ToastContext.jsx';
import { roomAPI } from '../services/endpoints.js';
import { formatPrice } from '../utils/format.js';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

const EMPTY = {
  name: '',
  description: '',
  price: '',
  capacity: 2,
  amenities: '',
  images: '',
  availabilityStatus: 'available',
  active: true,
  displayOrder: 0,
};

export default function Rooms() {
  const { notify } = useToast();
  const { data, loading, error, reload } = useAsyncData(() => roomAPI.listAll(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const rooms = data?.rooms || [];

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (room) => {
    setEditing(room);
    setForm({
      name: room.name,
      description: room.description,
      price: room.price ?? '',
      capacity: room.capacity,
      amenities: (room.amenities || []).join(', '),
      images: (room.images || []).join('\n'),
      availabilityStatus: room.availabilityStatus,
      active: room.active,
      displayOrder: room.displayOrder || 0,
    });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: form.price === '' ? null : Number(form.price),
        capacity: Number(form.capacity),
        displayOrder: Number(form.displayOrder) || 0,
        amenities: form.amenities.split(',').map((s) => s.trim()).filter(Boolean),
        images: form.images.split('\n').map((s) => s.trim()).filter(Boolean),
      };
      if (editing) {
        await roomAPI.update(editing._id, payload);
        notify('Room updated.', 'success');
      } else {
        await roomAPI.create(payload);
        notify('Room created.', 'success');
      }
      setModalOpen(false);
      await reload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await roomAPI.remove(deleteTarget._id);
      notify('Room deactivated.', 'success');
      setDeleteTarget(null);
      await reload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (room, patch) => {
    try {
      await roomAPI.update(room._id, { ...room, ...patch });
      await reload();
      notify('Room status updated.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-navy">Room Management</h2>
          <p className="mt-1 text-sm text-charcoal/60">Add rooms, set pricing and capacity, manage availability and photographs.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary"><Plus size={16} /> Add Room</button>
      </div>

      {loading && <LoadingSpinner label="Loading rooms…" />}
      {!loading && error && <EmptyState title="Unable to load rooms" description={error} action={<button type="button" onClick={reload} className="btn-primary">Retry</button>} />}
      {!loading && !error && (rooms.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room) => (
            <div key={room._id} className="card overflow-hidden">
              <ImageWithFallback src={room.images?.[0]} alt={room.name} className="h-44 w-full" />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold text-navy">{room.name}</h3>
                  <span className="shrink-0 text-sm font-semibold text-gold">{formatPrice(room.price)}</span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-charcoal/65">{room.description}</p>
                <p className="mt-3 text-xs text-charcoal/60">Capacity: {room.capacity} · {room.amenities?.length || 0} amenities · {room.images?.length || 0} photos</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${room.active ? 'bg-emerald-100 text-emerald-900' : 'bg-stone-100 text-stone-600'}`}>
                    {room.active ? 'Published' : 'Hidden'}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${room.availabilityStatus === 'available' ? 'bg-navy/10 text-navy' : 'bg-amber-100 text-amber-900'}`}>
                    {room.availabilityStatus}
                  </span>
                </div>
                <div className="mt-5 flex flex-wrap gap-2 border-t border-navy/10 pt-4">
                  <button type="button" onClick={() => openEdit(room)} className="inline-flex items-center gap-1 rounded-full border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white">
                    <Pencil size={13} /> Edit
                  </button>
                  <button type="button" onClick={() => toggle(room, { active: !room.active })} className="inline-flex items-center gap-1 rounded-full border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white">
                    <Power size={13} /> {room.active ? 'Hide' : 'Publish'}
                  </button>
                  <button type="button" onClick={() => setDeleteTarget(room)} className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-50">
                    <Trash2 size={13} /> Deactivate
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No rooms yet" description="Add your first room to display accommodation on the website." action={<button type="button" onClick={openCreate} className="btn-primary">Add Room</button>} />
      ))}

      <Modal open={modalOpen} title={editing ? 'Edit Room' : 'Add Room'} onClose={() => setModalOpen(false)} wide>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="input-label" htmlFor="room-name">Room name *</label>
              <input id="room-name" required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="input-label" htmlFor="room-price">Price (leave blank for "Price on request")</label>
              <input id="room-price" type="number" min="0" step="0.01" className="input-field" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div>
              <label className="input-label" htmlFor="room-capacity">Guest capacity *</label>
              <input id="room-capacity" required type="number" min="1" max="50" className="input-field" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
            </div>
            <div>
              <label className="input-label" htmlFor="room-order">Display order</label>
              <input id="room-order" type="number" className="input-field" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="input-label" htmlFor="room-description">Description *</label>
            <textarea id="room-description" required rows="3" className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="input-label" htmlFor="room-amenities">Amenities (comma separated)</label>
            <input id="room-amenities" className="input-field" placeholder="Garden view, Wi-Fi, Private bathroom" value={form.amenities} onChange={(e) => setForm({ ...form, amenities: e.target.value })} />
          </div>
          <div>
            <label className="input-label" htmlFor="room-images">Image URLs (one per line)</label>
            <textarea id="room-images" rows="3" className="input-field" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="input-label" htmlFor="room-availability">Availability status</label>
              <select id="room-availability" className="input-field" value={form.availabilityStatus} onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
            <div className="flex items-end pb-3">
              <label className="inline-flex items-center gap-2 text-sm text-navy">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 accent-navy" />
                Published on website
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-navy/10 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : 'Save Room'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Deactivate room?"
        message={`"${deleteTarget?.name || ''}" will be hidden from the website and marked unavailable.`}
        confirmLabel="Deactivate"
        danger
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={deactivate}
      />
    </div>
  );
}
