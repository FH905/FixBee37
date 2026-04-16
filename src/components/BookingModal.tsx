import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Calendar, MapPin, CheckCircle2 } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import AuthModal from './AuthModal';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceType: string | null;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, serviceType }) => {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  if (!isOpen) return null;

  const handleNext = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (step === 1 && date) setStep(2);
    else if (step === 2 && location) submitBooking();
  };

  const submitBooking = async () => {
    if (!user || !serviceType) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'bookings'), {
        customerId: user.uid,
        serviceType,
        date,
        location,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      setSuccess(true);
    } catch (error) {
      console.error("Error booking", error);
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setStep(1);
    setDate('');
    setLocation('');
    setSuccess(false);
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-card border border-border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative">
          <button 
            onClick={resetAndClose}
            className="absolute top-4 right-4 text-text-secondary hover:text-text-primary p-1"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="p-8">
            {success ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-16 h-16 text-primary mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2 text-text-primary">Booking Confirmed!</h2>
                <p className="text-text-secondary mb-8">An expert will be assigned to you shortly.</p>
                <button
                  onClick={resetAndClose}
                  className="w-full bg-base border border-border hover:border-primary text-text-primary font-medium py-3 rounded-lg transition-colors"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold mb-2 capitalize text-text-primary">{serviceType} Service</h2>
                <p className="text-text-secondary mb-8 text-sm">Step {step} of 2: {step === 1 ? 'Pick a Date' : 'Enter Location'}</p>
                
                {step === 1 && (
                  <div className="space-y-4">
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                      <input 
                        type="datetime-local" 
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full bg-base border border-border rounded-lg py-3 pl-10 pr-4 text-text-primary focus:outline-none focus:border-primary transition-colors"
                      />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-5 h-5 text-text-secondary" />
                      <textarea 
                        placeholder="Enter your full address in Cyberjaya..."
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        rows={3}
                        className="w-full bg-base border border-border rounded-lg py-3 pl-10 pr-4 text-text-primary focus:outline-none focus:border-primary transition-colors resize-none"
                      />
                    </div>
                  </div>
                )}
                
                <button
                  onClick={handleNext}
                  disabled={loading || (step === 1 && !date) || (step === 2 && !location)}
                  className="w-full bg-primary text-[#050505] font-medium py-3 rounded-lg mt-8 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Processing...' : step === 1 ? 'Next' : 'Confirm Booking'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
};

export default BookingModal;
