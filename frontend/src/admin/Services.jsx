import { useState } from 'react';
import { Loader2, Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { useToast } from '../context/ToastContext.jsx';
import { serviceAPI } from '../services/endpoints.js';
import { formatPrice } from '../utils/format.js';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

const EMPTY = { name: '', description: '', image: '', price: '', active: true, displayOrder: 0 };

export default function Services() {
  const { notify } = useToast();
  const { data, loading, error, reload } = useAsyncData(() => serviceAPI.listAll(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const services = data?.services || [];

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (service) => {
    setEditing(service);
    setForm({
      name: service.name,
      description: service.description,
      image: service.image || '',
      price: service.price ?? '',
      active: service.active,
      displayOrder: service.displayOrder || 0,
    });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: form.price === '' ? null : Number(form.price), displayOrder: Number(form.displayOrder) || 0 };
      if (editing) {
        await serviceAPI.update(editing._id, payload);
        notify('Service updated.', 'success');
      } else {
        await serviceAPI.create(payload);
        notify('Service created.', 'success');
      }
      setModalOpen(false);
      await reload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await serviceAPI.remove(deleteTarget._id);
      notify('Service deleted.', 'success');
      setDeleteTarget(null);
      await reload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (service) => {
    try {
      await serviceAPI.update(service._id, { ...service, active: !service.active });
      await reload();
      notify('Service status updated.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-navy">Service Management</h2>
          <p className="mt-1 text-sm text-charcoal/60">Add, edit, activate or deactivate the services shown on the website.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary"><Plus size={16} /> Add Service</button>
      </div>

      {loading && <LoadingSpinner label="Loading services…" />}
      {!loading && error && <EmptyState title="Unable to load services" description={error} action={<button type="button" onClick={reload} className="btn-primary">Retry</button>} />}
      {!loading && !error && (services.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <div key={service._id} className="card overflow-hidden">
              <ImageWithFallback src={service.image} alt={service.name} className="h-40 w-full" />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold text-navy">{service.name}</h3>
                  <span className="text-xs font-semibold text-gold">{formatPrice(service.price)}</span>
                </div>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-charcoal/65">{service.description}</p>
                <span className={`mt-3 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${service.active ? 'bg-emerald-100 text-emerald-900' : 'bg-stone-100 text-stone-600'}`}>
                  {service.active ? 'Active' : 'Inactive'}
                </span>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-navy/10 pt-4">
                  <button type="button" onClick={() => openEdit(service)} className="inline-flex items-center gap-1 rounded-full border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white">
                    <Pencil size={13} /> Edit
                  </button>
                  <button type="button" onClick={() => toggle(service)} className="inline-flex items-center gap-1 rounded-full border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white">
                    <Power size={13} /> {service.active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button type="button" onClick={() => setDeleteTarget(service)} className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-50">
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No services yet" description="Add your first service to display it on the website." action={<button type="button" onClick={openCreate} className="btn-primary">Add Service</button>} />
      ))}

      <Modal open={modalOpen} title={editing ? 'Edit Service' : 'Add Service'} onClose={() => setModalOpen(false)}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="input-label" htmlFor="service-name">Service name *</label>
            <input id="service-name" required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="input-label" htmlFor="service-description">Description *</label>
            <textarea id="service-description" required rows="3" className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="input-label" htmlFor="service-image">Image URL</label>
            <input id="service-image" className="input-field" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="input-label" htmlFor="service-price">Price (optional)</label>
              <input id="service-price" type="number" min="0" step="0.01" className="input-field" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div>
              <label className="input-label" htmlFor="service-order">Display order</label>
              <input id="service-order" type="number" className="input-field" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-navy">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 accent-navy" />
            Active on website
          </label>
          <div className="flex justify-end gap-3 border-t border-navy/10 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : 'Save Service'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete service?"
        message={`"${deleteTarget?.name || ''}" will be permanently removed.`}
        confirmLabel="Delete"
        danger
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
