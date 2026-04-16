import React, { useState } from 'react';
import { X, Mail, Lock, User as UserIcon } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendEmailVerification,
  signOut,
  updateProfile
} from 'firebase/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type AuthMode = 'login' | 'signup' | 'verify';

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [role, setRole] = useState<'customer' | 'expert'>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verifyEmail, setVerifyEmail] = useState('');

  if (!isOpen) return null;

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        
        // Save user profile data without using Firestore
        await updateProfile(userCredential.user, {
          displayName: name,
          photoURL: role // Storing role in photoURL to respect "No Firestore" constraint for auth
        });
        
        await sendEmailVerification(userCredential.user);
        await signOut(auth); // Do not sign them in automatically
        
        setVerifyEmail(email);
        setMode('verify');
      } else if (mode === 'login') {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        if (!userCredential.user.emailVerified) {
          // Block access and show verification screen
          await signOut(auth);
          setVerifyEmail(email);
          setMode('verify');
        } else {
          if (onSuccess) onSuccess();
          onClose();
        }
      }
    } catch (err: any) {
      const code = err.code;
      if (mode === 'login') {
        if (code === 'auth/wrong-password' || code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
          setError('Email or password is incorrect');
        } else {
          setError(err.message);
        }
      } else if (mode === 'signup') {
        if (code === 'auth/email-already-in-use') {
          setError('User already exists. Please sign in');
        } else {
          setError(err.message);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      
      // Keep "No Firestore" behavior for role capture
      if (mode === 'signup') {
        await updateProfile(result.user, {
          photoURL: role
        });
      }
      
      // Google accounts are inherently verified in most cases, but if they aren't:
      if (!result.user.emailVerified) {
        await signOut(auth);
        setVerifyEmail(result.user.email || '');
        setMode('verify');
      } else {
        if (onSuccess) onSuccess();
        onClose();
      }
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const resetFlow = () => {
    setMode('login');
    setError('');
    setPassword('');
  };

  if (mode === 'verify') {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-card border border-border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative p-8 text-center">
          <button onClick={onClose} className="absolute top-4 right-4 text-text-secondary hover:text-text-primary p-1">
            <X className="w-5 h-5" />
          </button>
          
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Mail className="w-8 h-8 text-primary" />
          </div>
          
          <h2 className="text-2xl font-bold mb-4 text-text-primary">Verify your email</h2>
          <p className="text-text-secondary mb-8 text-sm leading-relaxed">
            We have sent you a verification email to <span className="text-primary font-medium">{verifyEmail}</span>. Please verify it and log in.
          </p>
          <button
            onClick={resetFlow}
            className="w-full bg-primary text-[#050505] font-semibold py-3 rounded-lg hover:opacity-90 transition-opacity"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-text-secondary hover:text-text-primary p-1"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="p-8">
          <h2 className="text-2xl font-bold mb-2 text-text-primary">
            {mode === 'signup' ? 'Create an Account' : 'Welcome back'}
          </h2>
          <p className="text-text-secondary mb-6 text-sm">
            {mode === 'signup' ? 'Join FixBee to book services or offer your expertise.' : 'Sign in to your FixBee account.'}
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-3 rounded-lg mb-6">
              {error}
            </div>
          )}
          
          <form onSubmit={handleAuth} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div className="flex bg-base border border-border rounded-lg p-1 mb-4">
                  <button
                    type="button"
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${role === 'customer' ? 'bg-card text-text-primary shadow-sm border border-border' : 'text-text-secondary hover:text-text-primary'}`}
                    onClick={() => setRole('customer')}
                  >
                    I need a service
                  </button>
                  <button
                    type="button"
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${role === 'expert' ? 'bg-card text-text-primary shadow-sm border border-border' : 'text-text-secondary hover:text-text-primary'}`}
                    onClick={() => setRole('expert')}
                  >
                    I am an expert
                  </button>
                </div>

                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    required
                    className="w-full bg-base border border-border rounded-lg py-3 pl-10 pr-4 text-text-primary focus:outline-none focus:border-primary transition-colors text-sm"
                  />
                </div>
              </>
            )}

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                required
                className="w-full bg-base border border-border rounded-lg py-3 pl-10 pr-4 text-text-primary focus:outline-none focus:border-primary transition-colors text-sm"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                minLength={6}
                className="w-full bg-base border border-border rounded-lg py-3 pl-10 pr-4 text-text-primary focus:outline-none focus:border-primary transition-colors text-sm"
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-[#050505] font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 mt-2 hover:opacity-90"
            >
              {loading ? 'Processing...' : mode === 'signup' ? 'Sign Up' : 'Sign In'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-card text-text-secondary">Or continue with</span>
            </div>
          </div>
          
          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={loading}
            className="w-full bg-base border border-border text-text-primary font-semibold py-3 rounded-lg flex items-center justify-center gap-2 hover:border-primary transition-colors disabled:opacity-50"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Google
          </button>
          
          <div className="mt-6 text-center border-t border-border pt-6">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login');
                setError('');
              }}
              className="text-text-secondary hover:text-text-primary text-sm font-medium transition-colors"
            >
              {mode === 'login' ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
