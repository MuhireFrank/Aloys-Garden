import { useSEO } from '../hooks/useSEO.js';
import { useSettings } from '../context/SettingsContext.jsx';

export default function Privacy() {
  useSEO('Privacy Policy', 'How Aloys Garden House – Maison de Passage handles booking and contact information.');
  const { settings } = useSettings();

  return (
    <div className="bg-ivory pb-20 pt-36">
      <div className="container-x max-w-3xl">
        <span className="eyebrow">Legal</span>
        <h1 className="mt-3 text-4xl font-semibold text-navy">Privacy Policy</h1>
        <p className="mt-2 text-sm text-charcoal/60">Last updated: {new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p>
        <div className="card mt-8 space-y-6 p-8 text-sm leading-relaxed text-charcoal/75">
          <section>
            <h2 className="mb-2 text-xl font-semibold text-navy">Information we collect</h2>
            <p>
              When you submit a booking request or contact message, we collect the name, email address, phone number, preferred dates, guest count and any additional details you choose to provide. This information is used solely to review, manage and respond to your enquiry.
            </p>
          </section>
          <section>
            <h2 className="mb-2 text-xl font-semibold text-navy">How we use it</h2>
            <p>
              Details are accessible only to authorised {settings.businessName} administrators. We do not sell or share your personal information with third parties. An acknowledgement email is sent only if email delivery has been configured by management.
            </p>
          </section>
          <section>
            <h2 className="mb-2 text-xl font-semibold text-navy">External communication channels</h2>
            <p>
              WhatsApp, Instagram, Facebook and email links open external platforms governed by their own privacy policies. Messages sent through those channels are not automatically saved in this website’s database.
            </p>
          </section>
          <section>
            <h2 className="mb-2 text-xl font-semibold text-navy">Your rights</h2>
            <p>
              You may request access to, correction of, or deletion of your submitted information by contacting management through the contact page.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
