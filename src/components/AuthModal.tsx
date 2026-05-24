import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Mail, 
  Lock, 
  ChevronRight, 
  Sparkles, 
  CheckCircle, 
  HelpCircle,
  AlertCircle,
  GraduationCap
} from 'lucide-react';
import { auth, handleFirestoreError } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider 
} from 'firebase/auth';
import ConfirmationModal from './ConfirmationModal';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (email: string, displayName: string, photoURL: string | null, uid: string) => void;
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Custom confirmation modal trigger
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmData, setConfirmData] = useState({
    title: "",
    message: "",
    action: () => {}
  });

  const triggerConfirmation = (title: string, message: string, action: () => void) => {
    setConfirmData({ title, message, action });
    setShowConfirm(true);
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      // Configure popup parameter matching browser sandbox limits
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      onSuccess(
        user.email || '',
        user.displayName || 'Google Student',
        user.photoURL,
        user.uid
      );
      onClose();
    } catch (err: any) {
      console.error("Google login failed", err);
      setError(err.message || 'Failed to authenticate with Google. Note that if you are viewing this app inside an iframe, popup block settings might interfere.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all details.');
      return;
    }
    setError(null);

    // If it's a login and user is typing the requested admin creds, confirm first!
    if (isLogin && email.trim() === 'thepremanshu@gmail.com' && password === 'wertty') {
      triggerConfirmation(
        "Admin Login Requested",
        "You are logging in with the designated administrative account. Do you wish to proceed to the Administrator portal?",
        () => executeSubmit(true)
      );
    } else {
      executeSubmit(false);
    }
  };

  const executeSubmit = async (isAdminOverride: boolean) => {
    setIsLoading(true);
    setShowConfirm(false);
    
    try {
      if (isLogin) {
        try {
          // Attempt standard sign in
          const result = await signInWithEmailAndPassword(auth, email.trim(), password);
          const user = result.user;
          onSuccess(
            user.email || '',
            user.displayName || user.email?.split('@')[0] || 'Student',
            user.photoURL,
            user.uid
          );
          onClose();
        } catch (signInErr: any) {
          // Robust design: if the admin credentials are used but account does not exist yet!
          // Auto create the account so the user experience is flawless.
          if (email.trim() === 'thepremanshu@gmail.com' && password === 'wertty' && (signInErr.code === 'auth/user-not-found' || signInErr.code === 'auth/invalid-credential')) {
            console.log("Admin account not found. Provisioning admin account automatically...");
            const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
            const user = result.user;
            onSuccess(
              user.email || '',
              'Platform Admin',
              null,
              user.uid
            );
            onClose();
          } else {
            throw signInErr;
          }
        }
      } else {
        // Register standard account
        const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const user = result.user;
        onSuccess(
          user.email || '',
          displayName || email.split('@')[0],
          null,
          user.uid
        );
        onClose();
      }
    } catch (err: any) {
      console.error("Credentials Auth failure", err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Incorrect password or user not found. Please try again.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Please login instead.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password must contain at least 6 characters.');
      } else {
        setError(err.message || 'Authentication failed. Please verify credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div id="auth-modal-screen" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop blur overlay */}
            <motion.div
              id="auth-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0 bg-stone-950/85 backdrop-blur-md"
            />

            {/* Content card */}
            <motion.div
              id="auth-card"
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="relative w-full max-w-md overflow-hidden bg-stone-900 border border-stone-800 rounded-3xl shadow-2xl z-10 text-left"
            >
              {/* Top Accent line bar */}
              <div className="h-1 bg-gradient-to-r from-indigo-500 via-indigo-600 to-indigo-700 w-full" />

              {/* Close Button */}
              <button
                id="auth-close-btn"
                onClick={onClose}
                className="absolute top-4 right-4 p-2 text-stone-500 hover:text-white rounded-full hover:bg-stone-800 transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="p-6 md:p-8 space-y-6">
                {/* Brand Spotlight */}
                <div className="space-y-2 text-center">
                  
                  {/* Glowing Animated Brand Logo Core */}
                  <div className="relative w-16 h-16 flex items-center justify-center mx-auto mb-4 scale-110 select-none">
                    {/* Glowing Outer Spinning Ring */}
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 rounded-2xl border border-dashed border-indigo-500/80 shadow-[0_0_15px_rgba(99,102,241,0.25)]"
                    />
                    
                    {/* Counter-rotating Ring */}
                    <motion.div
                      animate={{ rotate: -360 }}
                      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-1.5 rounded-xl border border-dotted border-purple-500/50"
                    />

                    {/* Orbiting Spark */}
                    <motion.span 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                      className="absolute w-2 h-2 rounded-full bg-indigo-400 left-1/2 top-0 -translate-x-1/2 -mt-1 shadow-lg shadow-indigo-400"
                    />

                    {/* Inner core */}
                    <motion.div
                      animate={{ 
                        scale: [1, 1.08, 1],
                        boxShadow: [
                          "0 0 10px rgba(99,102,241,0.3)",
                          "0 0 25px rgba(99,102,241,0.6)",
                          "0 0 10px rgba(99,102,241,0.3)"
                        ]
                      }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                      className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-indigo-400 flex items-center justify-center shadow-xl shadow-indigo-600/30"
                    >
                      <GraduationCap className="w-6 h-6 text-white filter drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.4)]" />
                    </motion.div>
                  </div>

                  <h3 id="auth-header-title" className="text-xl font-extrabold text-white tracking-tight leading-none uppercase">
                    {isLogin ? 'Login' : 'Register Account'}
                  </h3>
                  <p className="text-xs text-stone-400 font-sans">
                    {isLogin ? 'Welcome back! Sign in to continue learning.' : 'Setup an account to save bookmarks.'}
                  </p>
                </div>

                {error && (
                  <div className="p-3 bg-red-900/10 border border-red-500/25 rounded-xl flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span id="auth-error-desc" className="text-xs text-red-300 leading-snug">{error}</span>
                  </div>
                )}

                {/* Main Auth Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {!isLogin && (
                    <div className="space-y-1.5">
                      <label className="text-[11px] uppercase tracking-wider font-bold text-stone-400 font-sans">
                        Display Name
                      </label>
                      <input
                        id="auth-input-name"
                        type="text"
                        placeholder="Your full name"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full px-4 py-3 bg-stone-950 border border-stone-800 rounded-xl text-sm text-white placeholder-stone-600 focus:outline-none focus:border-indigo-500 transition-colors"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[11px] uppercase tracking-wider font-bold text-stone-400 font-sans">
                      Email Address
                    </label>
                    <div className="relative">
                      <input
                        id="auth-input-email"
                        type="email"
                        placeholder="name@domain.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full pl-10 pr-4 py-3 bg-stone-950 border border-stone-800 rounded-xl text-sm text-white placeholder-stone-600 focus:outline-none focus:border-indigo-500 transition-colors"
                      />
                      <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-600" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] uppercase tracking-wider font-bold text-stone-400 font-sans">
                      Secure Password
                    </label>
                    <div className="relative">
                      <input
                        id="auth-input-password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full pl-10 pr-4 py-3 bg-stone-950 border border-stone-800 rounded-xl text-sm text-white placeholder-stone-600 focus:outline-none focus:border-indigo-500 transition-colors"
                      />
                      <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-600" />
                    </div>
                  </div>

                  <button
                    id="auth-submit-btn"
                    type="submit"
                    disabled={isLoading}
                    className="w-full font-bold text-sm bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl shadow-lg transition-colors flex items-center justify-center space-x-1"
                  >
                    {isLoading ? (
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      <>
                        <span>{isLogin ? 'Access Core Platform' : 'Generate Credentials'}</span>
                        <ChevronRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Divider */}
                <div className="relative flex items-center justify-center py-1">
                  <div className="absolute inset-x-0 h-px bg-stone-850" />
                  <span className="relative px-3 text-[10px] font-bold tracking-wider uppercase text-stone-600 bg-stone-900 font-sans">
                    Or Continue With
                  </span>
                </div>

                {/* Third party provider button: Continue with Google */}
                <button
                  id="google-auth-btn"
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="w-full font-semibold text-sm bg-stone-950 hover:bg-stone-850 text-white py-3 px-4 rounded-xl border border-stone-800 transition-all flex items-center justify-center space-x-3 hover:scale-[1.01]"
                >
                  <svg className="w-4.5 h-4.5" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                {/* Flip State Trigger */}
                <div className="text-center pt-2">
                  <button
                    id="auth-toggle-state-btn"
                    onClick={() => setIsLogin(!isLogin)}
                    className="text-xs text-stone-500 hover:text-white transition-colors"
                  >
                    {isLogin 
                      ? "Don't have an account? Registry here" 
                      : 'Already have an account? Authenticate here'
                    }
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Embedded confirmation popup inside Auth flow */}
      <ConfirmationModal
        isOpen={showConfirm}
        title={confirmData.title}
        message={confirmData.message}
        confirmText="Login as Admin"
        cancelText="Cancel"
        type="info"
        isLoading={isLoading}
        onConfirm={confirmData.action}
        onCancel={() => {
          setShowConfirm(false);
          setIsLoading(false);
        }}
      />
    </>
  );
}
