import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { useToast } from '../context/ToastContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { settingsAPI } from '../services/endpoints.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

function flatForm(settings) {
  return {
    businessName: settings.businessName || '',
    tagline: settings.tagline || '',
    logo: settings.logo || '',
    address: settings.address || '',
    phone: settings.phone || '',
    email: settings.email || '',
    whatsappNumber: settings.whatsappNumber || '',
    instagramLink: settings.instagramLink || '',
    facebookLink: settings.facebookLink || '',
    receptionHours: settings.receptionHours || '',
    heroTitle: settings.homepage?.heroTitle || '',
    heroSubtitle: settings.homepage?.heroSubtitle || '',
    heroDescription: settings.homepage?.heroDescription || '',
    heroImage: settings.homepage?.heroImage || '',
    aboutTitle: settings.homepage?.aboutTitle || '',
    aboutDescription: settings.homepage?.aboutDescription || '',
    aboutImage: settings.homepage?.aboutImage || '',
    ctaTitle: settings.homepage?.ctaTitle || '',
    ctaDescription: settings.homepage?.ctaDescription || '',
    defaultHero: settings.defaultImages?.hero || '',
    defaultAbout: settings.defaultImages?.about || '',
    defaultRoom: settings.defaultImages?.room || '',
    defaultGallery: settings.defaultImages?.gallery || '',
  };
}

export default function Settings() {
  const { notify } = useToast();
  const { refreshSettings } = useSettings();
  const { data, loading, error, reload } = useAsyncData(() => settingsAPI.getAdmin(), []);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data?.settings) setForm(flatForm(data.settings));
  }, [data]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsAPI.update({
        businessName: form.businessName,
        tagline: form.tagline,
        logo: form.logo,
        address: form.address,
        phone: form.phone,
        email: form.email,
        whatsappNumber: form.whatsappNumber,
        instagramLink: form.instagramLink,
        facebookLink: form.facebookLink,
        receptionHours: form.receptionHours,
        homepage: {
          heroTitle: form.heroTitle,
          heroSubtitle: form.heroSubtitle,
          heroDescription: form.heroDescription,
          heroImage: form.heroImage,
          aboutTitle: form.aboutTitle,
          aboutDescription: form.aboutDescription,
          aboutImage: form.aboutImage,
          ctaTitle: form.ctaTitle,
          ctaDescription: form.ctaDescription,
        },
        defaultImages: {
          hero: form.defaultHero,
          about: form.defaultAbout,
          room: form.defaultRoom,
          gallery: form.defaultGallery,
        },
      });
      await refreshSettings();
      notify('Website settings saved and published.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading settings…" />;
  if (error || !form) return <EmptyState title="Unable to load settings" description={error} action={<button type="button" onClick={reload} className="btn-primary">Retry</button>} />;

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-navy">Website Settings</h2>
          <p className="mt-1 text-sm text-charcoal/60">Configure business details, contact channels, homepage content and default images.</p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : <><Save size={16} /> Save Changes</>}
        </button>
      </div>

      <section className="card p-6 sm:p-8">
        <h3 className="text-lg font-semibold text-navy">Business identity</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Business name" value={form.businessName} onChange={(v) => update('businessName', v)} />
          <Field label="Tagline" value={form.tagline} onChange={(v) => update('tagline', v)} />
          <Field label="Logo URL" value={form.logo} onChange={(v) => update('logo', v)} placeholder="Optional — default monogram is used" wide />
        </div>
      </section>

      <section className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-navy">Contact & social media</h3>
          <span className="text-xs text-charcoal/55">Leave blank if not yet published — no placeholder contact details will be shown.</span>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Address" value={form.address} onChange={(v) => update('address', v)} />
          <Field label="Reception hours" value={form.receptionHours} onChange={(v) => update('receptionHours', v)} placeholder="e.g. Monday–Sunday, 8:00–20:00" />
          <Field label="Phone number" value={form.phone} onChange={(v) => update('phone', v)} />
          <Field label="Email address" value={form.email} onChange={(v) => update('email', v)} />
          <Field label="WhatsApp number (with country code, digits only)" value={form.whatsappNumber} onChange={(v) => update('whatsappNumber', v)} placeholder="e.g. 250788000000" />
          <Field label="Instagram profile URL" value={form.instagramLink} onChange={(v) => update('instagramLink', v)} />
          <Field label="Facebook page URL" value={form.facebookLink} onChange={(v) => update('facebookLink', v)} wide />
        </div>
      </section>

      <section className="card p-6 sm:p-8">
        <h3 className="text-lg font-semibold text-navy">Homepage content</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Hero heading" value={form.heroTitle} onChange={(v) => update('heroTitle', v)} />
          <Field label="Hero subtitle" value={form.heroSubtitle} onChange={(v) => update('heroSubtitle', v)} />
          <Field label="Hero description" value={form.heroDescription} onChange={(v) => update('heroDescription', v)} textarea wide />
          <Field label="Hero image URL" value={form.heroImage} onChange={(v) => update('heroImage', v)} wide />
          <Field label="About heading" value={form.aboutTitle} onChange={(v) => update('aboutTitle', v)} />
          <Field label="About image URL" value={form.aboutImage} onChange={(v) => update('aboutImage', v)} />
          <Field label="About description" value={form.aboutDescription} onChange={(v) => update('aboutDescription', v)} textarea wide />
          <Field label="Call-to-action heading" value={form.ctaTitle} onChange={(v) => update('ctaTitle', v)} />
          <Field label="Call-to-action description" value={form.ctaDescription} onChange={(v) => update('ctaDescription', v)} wide />
        </div>
      </section>

      <section className="card p-6 sm:p-8">
        <h3 className="text-lg font-semibold text-navy">Default images</h3>
        <p className="mt-1 text-xs text-charcoal/55">Used when a room, service or photograph does not have its own image.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Default hero image" value={form.defaultHero} onChange={(v) => update('defaultHero', v)} />
          <Field label="Default about image" value={form.defaultAbout} onChange={(v) => update('defaultAbout', v)} />
          <Field label="Default room image" value={form.defaultRoom} onChange={(v) => update('defaultRoom', v)} />
          <Field label="Default gallery image" value={form.defaultGallery} onChange={(v) => update('defaultGallery', v)} />
        </div>
      </section>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

function Field({ label, value, onChange, placeholder = '', textarea = false, wide = false }) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <label className="input-label" htmlFor={id}>{label}</label>
      {textarea ? (
        <textarea id={id} rows="3" className="input-field resize-y" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} className="input-field" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}
