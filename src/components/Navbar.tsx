import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Menu, X } from 'lucide-react';
import AuthModal from './AuthModal';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { user, role, logout } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'bookings', label: role === 'expert' ? 'Job Board & Bookings' : 'My Bookings' },
    { id: 'services', label: 'Services' },
    { id: 'messages', label: 'Messages' },
    { id: 'support', label: 'Support' },
  ];

  const handleLogout = async () => {
    await logout();
    setActiveTab('dashboard'); // Redirect to dashboard
    setIsAuthModalOpen(true); // Return to auth screen as requested
  };

  return (
    <>
      <aside className="md:fixed md:w-60 md:h-screen border-b md:border-b-0 md:border-r border-border bg-base p-4 md:p-8 flex flex-col justify-between z-50">
        <div>
          <div className="flex items-center justify-between md:justify-start gap-2 text-primary font-extrabold text-2xl tracking-tight">
            <div className="flex items-center gap-2">
              <span className="text-xl">🐝</span> FixBee
            </div>
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-text-secondary hover:text-text-primary p-1"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
          <ul className={`mt-8 md:mt-12 space-y-2 ${isMobileMenuOpen ? 'block' : 'hidden md:block'}`}>
            {navItems.map(item => (
              <li 
                key={item.id}
                onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
                className={`text-sm font-medium py-3 flex items-center gap-3 cursor-pointer transition-colors ${
                  activeTab === item.id ? 'text-primary' : 'text-text-secondary hover:text-primary'
                }`}
              >
                {item.label}
              </li>
            ))}
          </ul>
        </div>
        
        <div className={`pt-6 border-t border-border mt-6 ${isMobileMenuOpen ? 'block' : 'hidden md:block'}`}>
          {user ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded flex-shrink-0"></div>
              <div className="overflow-hidden">
                <div className="text-sm font-semibold truncate text-text-primary">{user.displayName || 'FixBee Profile'}</div>
                <div className="text-xs text-text-secondary capitalize truncate">{role || 'Resident'}</div>
              </div>
              <button onClick={handleLogout} className="ml-auto text-text-secondary hover:text-red-500 transition-colors" title="Logout">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button onClick={() => setIsAuthModalOpen(true)} className="w-full bg-card border border-border hover:border-primary text-text-primary py-2 rounded-lg text-sm font-medium transition-colors">
              Sign In
            </button>
          )}
        </div>
      </aside>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {
          setIsAuthModalOpen(false);
          setActiveTab('dashboard'); // Redirect to dashboard on successful sign-in
        }}
      />
    </>
  );
};

export default Navbar;
