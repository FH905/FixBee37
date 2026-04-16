import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ServiceDirectory from './components/ServiceDirectory';
import MapSection from './components/MapSection';
import Testimonials from './components/Testimonials';
import AiAssistant from './components/AiAssistant';
import BookingsView from './components/BookingsView';

const Dashboard = () => (
  <div className="flex flex-col gap-8">
    <Hero />
    <ServiceDirectory />
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 flex-grow">
      <MapSection />
      <Testimonials />
    </div>
  </div>
);

const PlaceholderView = ({ title }: { title: string }) => (
  <div className="bg-card border border-border rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
    <h2 className="text-2xl font-bold text-text-primary mb-2">{title}</h2>
    <p className="text-text-secondary">This section is currently under construction.</p>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <ErrorBoundary>
      <AuthProvider>
        <div className="flex flex-col md:flex-row min-h-screen bg-base text-text-primary">
          <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
          <main className="flex-1 p-6 md:p-10 md:ml-60 flex flex-col gap-8 max-w-6xl mx-auto w-full">
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'bookings' && <BookingsView />}
            {activeTab === 'services' && <ServiceDirectory />}
            {activeTab === 'messages' && <PlaceholderView title="Messages" />}
            {activeTab === 'support' && <PlaceholderView title="Support" />}
          </main>
          <AiAssistant />
        </div>
      </AuthProvider>
    </ErrorBoundary>
  );
}
