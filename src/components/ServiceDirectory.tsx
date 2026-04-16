import React, { useState } from 'react';
import { Sparkles, Droplets, Zap, Wind } from 'lucide-react';
import BookingModal from './BookingModal';

const services = [
  { id: 'cleaning', name: 'Cleaning', icon: Sparkles, desc: 'Deep cleaning for homes and offices.', price: 'From RM 50' },
  { id: 'plumbing', name: 'Plumbing', icon: Droplets, desc: 'Leak repairs, pipe installation, and unclogging.', price: 'From RM 80' },
  { id: 'electrical', name: 'Electrical', icon: Zap, desc: 'Wiring, lighting, and electrical repairs.', price: 'From RM 100' },
  { id: 'ac', name: 'Air-Cond', icon: Wind, desc: 'Air conditioning cleaning, repair, and gas refill.', price: 'From RM 120' },
];

const ServiceDirectory = () => {
  const [selectedService, setSelectedService] = useState<string | null>(null);

  return (
    <section id="services">
      <h2 className="text-xs uppercase tracking-[0.1em] text-text-secondary mb-4">Available Services</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {services.map((service) => {
          const Icon = service.icon;
          return (
            <div 
              key={service.id}
              onClick={() => setSelectedService(service.id)}
              className="bg-card border border-border p-6 rounded-xl text-center cursor-pointer hover:border-primary transition-colors group"
            >
              <div className="w-12 h-12 bg-icon-bg rounded-lg mx-auto mb-4 flex items-center justify-center text-primary text-xl">
                <Icon className="w-6 h-6" />
              </div>
              <div className="text-[15px] font-semibold text-text-primary">{service.name}</div>
              <div className="text-xs text-text-secondary mt-2">{service.price}</div>
            </div>
          );
        })}
      </div>

      <BookingModal 
        isOpen={!!selectedService} 
        onClose={() => setSelectedService(null)} 
        serviceType={selectedService} 
      />
    </section>
  );
};

export default ServiceDirectory;
