import { useState } from 'react';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { useToast } from '../context/ToastContext.jsx';
import { galleryAPI } from '../services/endpoints.js';
import { GALLERY_CATEGORIES } from '../utils/format.js';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

const EMPTY = { imageUrl: '', caption: '', category: 'Gardens', displayOrder: 0, active: true };

export default function Gallery() {
  const { notify } = useToast();
  const { data, loading, error, reload } = useAsyncData(() => galleryAPI.listAll(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const items = data?.items || [];

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (item) => {
    setEditing(item);
    setForm({
      imageUrl: item.imageUrl,
      caption: item.caption || '',
      category: item.category,
      displayOrder: item.displayOrder || 0,
      active: item.active,
    });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, displayOrder: Number(form.displayOrder) || 0 };
      if (editing) {
        await galleryAPI.update(editing._id, payload);
        notify('Gallery photograph updated.', 'success');
      } else {
        await galleryAPI.create(payload);
        notify('Gallery photograph added.', 'success');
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
      await galleryAPI.remove(deleteTarget._id);
      notify('Photograph deleted.', 'success');
      setDeleteTarget(null);
      await reload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-navy">Gallery Management</h2>
          <p className="mt-1 text-sm text-charcoal/60">Manage photographs, captions, categories and display order.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary"><Plus size={16} /> Add Photograph</button>
      </div>

      {loading && <LoadingSpinner label="Loading gallery…" />}
      {!loading && error && <EmptyState title="Unable to load gallery" description={error} action={<button type="button" onClick={reload} className="btn-primary">Retry</button>} />}
      {!loading && !error && (items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <div key={item._id} className="card overflow-hidden">
              <ImageWithFallback src={item.imageUrl} alt={item.caption || item.category} className="h-44 w-full" />
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-gold">{item.category}</span>
                  <span className="text-[10px] text-charcoal/45">Order {item.displayOrder}</span>
                </div>
                <p className="mt-1 truncate text-sm font-medium text-navy">{item.caption || 'Untitled'}</p>
                <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${item.active ? 'bg-emerald-100 text-emerald-900' : 'bg-stone-100 text-stone-600'}`}>
                  {item.active ? 'Visible' : 'Hidden'}
                </span>
                <div className="mt-3 flex gap-2 border-t border-navy/10 pt-3">
                  <button type="button" onClick={() => openEdit(item)} className="inline-flex items-center gap-1 rounded-full border border-navy/20 px-3 py-1 text-xs font-semibold text-navy hover:bg-navy hover:text-white">
                    <Pencil size={12} /> Edit
                  </button>
                  <button type="button" onClick={() => setDeleteTarget(item)} className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-800 hover:bg-red-50">
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No photographs yet" description="Add photographs to build your gallery." action={<button type="button" onClick={openCreate} className="btn-primary">Add Photograph</button>} />
      ))}

      <Modal open={modalOpen} title={editing ? 'Edit Photograph' : 'Add Photograph'} onClose={() => setModalOpen(false)}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="input-label" htmlFor="gallery-url">Image URL *</label>
            <input id="gallery-url" required className="input-field" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          </div>
          <div>
            <label className="input-label" htmlFor="gallery-caption">Caption</label>
            <input id="gallery-caption" className="input-field" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="input-label" htmlFor="gallery-category">Category</label>
              <select id="gallery-category" className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {GALLERY_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div>
              <label className="input-label" htmlFor="gallery-order">Display order</label>
              <input id="gallery-order" type="number" className="input-field" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-navy">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 accent-navy" />
            Visible on website
          </label>
          <div className="flex justify-end gap-3 border-t border-navy/10 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : 'Save Photograph'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete photograph?"
        message="This photograph will be permanently removed from the gallery."
        confirmLabel="Delete"
        danger
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
