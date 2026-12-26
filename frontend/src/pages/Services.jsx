import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSEO } from '../hooks/useSEO.js';
import { useAsyncData } from '../hooks/useAsyncData.js';
import { serviceAPI } from '../services/endpoints.js';
import { DEFAULT_SETTINGS } from '../assets/placeholderImages.js';
import PageHero from '../components/PageHero.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Services() {
  useSEO('Services', 'Discover accommodation, garden experiences, guest reception, private events and special occasion services at Aloys Garden House.');
  const { data, loading, error } = useAsyncData(() => serviceAPI.listPublic(), []);
  const services = data?.services || [];

  return (
    <>
      <PageHero
        title="Our Services"
        subtitle="Thoughtful hospitality"
        description="Tailored experiences for restful stays, garden visits and memorable gatherings."
        image={DEFAULT_SETTINGS.defaultImages.gallery}
        breadcrumb="Services"
      />
      <section className="section-pad bg-ivory">
        <div className="container-x">
          <SectionHeading
            eyebrow="What we offer"
            title="Made for Every Kind of Visit"
            description="Select a service to begin a booking request. Management will confirm availability and details."
          />
          {loading && <LoadingSpinner label="Loading services…" />}
          {!loading && error && <EmptyState title="Unable to load services" description={error} />}
          {!loading && !error && (services.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service, index) => <ServiceCard key={service._id} service={service} index={index} />)}
            </div>
          ) : (
            <EmptyState title="Services coming soon" description="Please check back soon." />
          ))}
          <div className="mt-12 text-center">
            <Link to="/appointments" className="btn-primary">
              Request an Appointment <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
