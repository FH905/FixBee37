import React from 'react';

const testimonials = [
  {
    quote: "Fixed my AC leak at Symphony Hills in under an hour. Best service in Cyber.",
    author: "Sarah K."
  },
  {
    quote: "Professional plumber found via FixBee. Came to Tamarind Square quickly!",
    author: "Jason Lee"
  },
  {
    quote: "The Bee AI assistant helped me figure out exactly what electrical service I needed. Booked instantly.",
    author: "Siti A."
  }
];

const Testimonials = () => {
  return (
    <section className="flex flex-col">
      <h2 className="text-xs uppercase tracking-[0.1em] text-text-secondary mb-4">Local Reviews</h2>
      <div className="flex flex-col gap-4">
        {testimonials.map((t, i) => (
          <div key={i} className="bg-card border-l-4 border-primary p-5 rounded-r-xl">
            <p className="text-[13px] leading-relaxed italic text-text-secondary mb-3">"{t.quote}"</p>
            <div className="text-xs font-bold text-text-primary">{t.author}</div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
