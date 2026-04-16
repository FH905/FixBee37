import React from 'react';

const Hero = () => {
  return (
    <header className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="w-full md:w-[400px] bg-card border border-border px-4 py-3 rounded-lg text-text-secondary text-sm flex items-center gap-2">
          <span className="opacity-50">🔍</span>
          <input type="text" placeholder="Search for plumbers, cleaners..." className="bg-transparent border-none outline-none w-full text-text-primary" />
        </div>
        <div className="bg-card border border-border px-4 py-2 rounded-md text-[13px] flex items-center gap-2 whitespace-nowrap">
          <span>📍</span> Cyberjaya, Selangor
        </div>
      </div>
      <div className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-text-primary">On-Demand Home Services</h1>
        <p className="text-text-secondary text-sm">Fast, reliable, and minimalist. Connect with local experts instantly.</p>
      </div>
    </header>
  );
};

export default Hero;
