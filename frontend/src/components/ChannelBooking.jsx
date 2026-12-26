import { Instagram, Mail, MessageCircle, Facebook, ArrowUpRight, Info } from 'lucide-react';
import { useSettings } from '../context/SettingsContext.jsx';
import { buildMailtoLink, buildWhatsAppLink, instagramDirectUrl, safeExternalUrl } from '../utils/format.js';
import SectionHeading from './SectionHeading.jsx';

export default function ChannelBooking({ bookingSummary = '' }) {
  const { settings } = useSettings();
  const message = bookingSummary || `Hello ${settings.businessName}, I would like to request an appointment or a stay. Please share availability and next steps.`;
  const subject = `Booking enquiry – ${settings.businessName}`;

  const whatsapp = buildWhatsAppLink(settings.whatsappNumber, message);
  const instagram = instagramDirectUrl(settings.instagramLink);
  const facebook = safeExternalUrl(settings.facebookLink);
  const emailLink = buildMailtoLink(settings.email, subject, message);

  const channels = [
    {
      name: 'WhatsApp',
      icon: MessageCircle,
      href: whatsapp,
      external: true,
      description: 'Start a conversation with your booking details prefilled.',
      help: 'Open WhatsApp and send the prefilled message to our team.',
    },
    {
      name: 'Instagram',
      icon: Instagram,
      href: instagram,
      external: true,
      description: 'Open a direct chat with our team on Instagram.',
      help: 'Tap to open Instagram and send your booking request as a Direct Message.',
    },
    {
      name: 'Facebook Messenger',
      icon: Facebook,
      href: facebook,
      external: true,
      description: 'Message us directly on Facebook.',
      help: 'Open our Facebook profile and tap Message to send your booking request.',
    },
    {
      name: 'Email',
      icon: Mail,
      href: emailLink,
      external: false,
      description: 'Send a detailed enquiry from your email application.',
      help: 'Your email app will open with the subject and message prefilled.',
    },
  ];

  return (
    <section className="section-pad bg-white" id="preferred-channel">
      <div className="container-x">
        <SectionHeading
          eyebrow="Alternative booking methods"
          title="Book Through Your Preferred Channel"
          description="Prefer messaging or email? Reach out through the channel that suits you best."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map((channel) => {
            const Icon = channel.icon;
            const configured = Boolean(channel.href);
            const Card = configured ? 'a' : 'div';
            return (
              <Card
                key={channel.name}
                {...(configured
                  ? {
                      href: channel.href,
                      ...(channel.external ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
                    }
                  : {})}
                className={`card flex flex-col p-6 transition-all duration-300 ${
                  configured ? 'hover:-translate-y-1 hover:border-gold/60 hover:shadow-soft' : 'opacity-75'
                }`}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy/5 text-navy">
                  <Icon size={24} />
                </span>
                <h3 className="mt-5 text-xl font-semibold text-navy">{channel.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal/70">{channel.description}</p>
                {configured ? (
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
                    {channel.name === 'Email' ? 'Compose email' : 'Open channel'} <ArrowUpRight size={15} />
                  </span>
                ) : (
                  <span className="mt-5 text-xs font-medium text-charcoal/50">Not yet configured by management</span>
                )}
                {configured && <p className="mt-2 text-[11px] leading-relaxed text-charcoal/50">{channel.help}</p>}
              </Card>
            );
          })}
        </div>
        <p className="mt-7 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-charcoal/60">
          <Info size={15} className="mt-0.5 shrink-0 text-gold" />
          Messages sent through WhatsApp, Instagram, Facebook or email are reviewed by management and are not automatically saved in the online booking database.
        </p>
      </div>
    </section>
  );
}
