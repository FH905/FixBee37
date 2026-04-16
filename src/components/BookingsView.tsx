import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

const BookingsView = () => {
  const { user, role } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    let q;
    if (role === 'customer') {
      q = query(collection(db, 'bookings'), where('customerId', '==', user.uid));
    } else if (role === 'expert') {
      // Experts can see all bookings to find jobs
      q = query(collection(db, 'bookings')); 
    } else {
      return;
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort by newest first
      setBookings(data.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    });

    return () => unsubscribe();
  }, [user, role]);

  const handleAccept = async (bookingId: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'accepted',
        expertId: user?.uid
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  const handleComplete = async (bookingId: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'completed'
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  const handleCancel = async (bookingId: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'cancelled'
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  if (!user) {
    return (
      <div className="bg-card border border-border rounded-2xl p-12 text-center">
        <h2 className="text-xl font-bold mb-2">Please Sign In</h2>
        <p className="text-text-secondary">You need to be logged in to view bookings.</p>
      </div>
    );
  }

  // Filter out cancelled/completed jobs for experts unless they are the assigned expert
  const displayBookings = role === 'expert' 
    ? bookings.filter(b => b.status === 'pending' || b.expertId === user.uid)
    : bookings;

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold text-text-primary">
        {role === 'expert' ? 'Job Board & Bookings' : 'My Bookings'}
      </h2>
      
      {role === 'expert' && (
        <p className="text-text-secondary text-sm -mt-4 mb-2">
          Browse available service requests from customers and accept jobs.
        </p>
      )}

      {displayBookings.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <p className="text-text-secondary">No bookings found.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {displayBookings.map(booking => (
            <div key={booking.id} className="bg-card border border-border p-6 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-semibold text-text-primary capitalize">{booking.serviceType} Service</span>
                  <span className={`text-[10px] uppercase tracking-wider px-2 py-1 rounded font-bold ${
                    booking.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                    booking.status === 'accepted' ? 'bg-blue-500/10 text-blue-500' :
                    booking.status === 'completed' ? 'bg-green-500/10 text-green-500' :
                    'bg-red-500/10 text-red-500'
                  }`}>
                    {booking.status}
                  </span>
                </div>
                <div className="text-sm text-text-secondary mb-1">📍 {booking.location}</div>
                <div className="text-sm text-text-secondary">📅 {booking.date ? new Date(booking.date).toLocaleString() : 'No date'}</div>
              </div>
              
              <div className="flex gap-2 w-full md:w-auto">
                {role === 'expert' && booking.status === 'pending' && (
                  <button onClick={() => handleAccept(booking.id)} className="flex-1 md:flex-none bg-primary text-[#050505] px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
                    Accept Job
                  </button>
                )}
                {role === 'expert' && booking.status === 'accepted' && booking.expertId === user.uid && (
                  <button onClick={() => handleComplete(booking.id)} className="flex-1 md:flex-none bg-green-500/20 text-green-500 hover:bg-green-500/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                    Mark Completed
                  </button>
                )}
                {role === 'customer' && booking.status === 'pending' && (
                  <button onClick={() => handleCancel(booking.id)} className="flex-1 md:flex-none bg-base border border-border text-red-500 hover:border-red-500 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingsView;
