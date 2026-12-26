import { MessageCircle } from 'lucide-react';
import { useSettings } from '../context/SettingsContext.jsx';
import { buildWhatsAppLink } from '../utils/format.js';

export default function FloatingWhatsApp() {
  const { settings } = useSettings();
  const link = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.businessName}, I would like to enquire about booking an appointment or a stay.`
  );
  if (!link) return null;

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact us on WhatsApp"
      title="Book via WhatsApp"
      className="fixed bottom-5 left-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-gold"
    >
      <MessageCircle size={26} />
    </a>
  );
}
