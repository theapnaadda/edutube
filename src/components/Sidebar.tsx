import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Flame, 
  Clock, 
  GraduationCap, 
  Layers, 
  Terminal, 
  ShieldAlert, 
  LogOut, 
  LogIn, 
  BookOpen, 
  Menu, 
  X,
  Compass,
  Bookmark,
  Activity,
  Award,
  Info,
  ShieldCheck
} from 'lucide-react';
import { Category, ViewType, UserProfile } from '../types';

interface SidebarProps {
  currentView: ViewType;
  selectedCategory: Category | null;
  selectedHistory: boolean;
  onNavigate: (view: ViewType, category?: Category | null, watchHistory?: boolean) => void;
  user: UserProfile | null;
  onLogoutClick: () => void;
  onLoginClick: () => void;
  isOpen: boolean;
  onToggleMobile: () => void;
}

export default function Sidebar({
  currentView,
  selectedCategory,
  selectedHistory,
  onNavigate,
  user,
  onLogoutClick,
  onLoginClick,
  isOpen,
  onToggleMobile
}: SidebarProps) {
  
  const categories: Category[] = ['JEE', 'NEET', 'Class 11', 'Class 12', 'AI & Development'];

  const getCategoryIcon = (category: Category) => {
    switch (category) {
      case 'JEE':
        return <Terminal className="w-4 h-4" />;
      case 'NEET':
        return <Compass className="w-4 h-4" />;
      case 'Class 11':
        return <BookOpen className="w-4 h-4" />;
      case 'Class 12':
        return <GraduationCap className="w-4 h-4" />;
      case 'AI & Development':
        return <Terminal className="w-4 h-4 text-indigo-400" />;
      default:
        return <Layers className="w-4 h-4" />;
    }
  };

  const navItems = [
    { view: 'home' as ViewType, label: 'Browse Home', icon: <Home className="w-4 h-4" /> },
    { view: 'learning' as ViewType, label: 'Learning Center', icon: <GraduationCap className="w-4 h-4 text-indigo-400" /> },
    { view: 'recently-viewed' as ViewType, label: 'Recently Viewed', icon: <Clock className="w-4 h-4 text-emerald-400" /> },
    { view: 'trending' as ViewType, label: 'Trending Lectures', icon: <Flame className="w-4 h-4 text-amber-500" /> },
    { view: 'watch-history' as ViewType, label: 'My Bookmarks', icon: <Bookmark className="w-4 h-4 text-indigo-400" /> }
  ];

  const infoItems = [
    { view: 'version' as ViewType, label: 'App Version Log', icon: <Award className="w-4 h-4 text-[#ffffff60]" /> },
    { view: 'disclaimer' as ViewType, label: 'Legal Disclaimer', icon: <Info className="w-4 h-4 text-[#ffffff60]" /> },
    { view: 'privacy' as ViewType, label: 'Privacy Policy', icon: <ShieldCheck className="w-4 h-4 text-[#ffffff60]" /> }
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0a0a0a] text-white p-5 select-none text-left border-r border-white/5">
      {/* Brand Header */}
      <div className="flex items-center space-x-3 pb-8 pt-2 border-b border-white/5 leading-none group cursor-pointer" onClick={() => onNavigate('home')}>
        <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
          {/* Glowing Outer Spinning Ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-xl border border-dashed border-indigo-500/65 group-hover:border-indigo-400 group-hover:scale-110 transition-all duration-300"
          />
          
          {/* Secondary Counter-rotating Ring */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute inset-1 rounded-lg border border-dotted border-purple-500/40 group-hover:border-indigo-300"
          />

          {/* Inner Glow Core with Icon */}
          <motion.div
            animate={{ 
              scale: [1, 1.05, 1],
              boxShadow: [
                "0 0 10px rgba(99,102,241,0.2)",
                "0 0 20px rgba(99,102,241,0.4)",
                "0 0 10px rgba(99,102,241,0.2)"
              ]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center relative overflow-hidden"
          >
            <GraduationCap className="w-4 h-4 text-white relative z-10 filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]" />
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
          </motion.div>
          
          {/* Orbiting tiny spark element */}
          <motion.span 
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute w-1.5 h-1.5 rounded-full bg-indigo-300 left-1/2 top-0 -translate-x-1/2 -mt-0.5 shadow-lg shadow-indigo-400"
          />
        </div>
        <div className="flex flex-col text-left leading-none">
          <h1 className="text-lg font-black tracking-widest text-white group-hover:text-indigo-400 transition-colors uppercase flex items-center font-display">
            {"EDUTUBE".split("").map((char, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.03,
                  ease: "easeOut"
                }}
                whileHover={{ 
                  scale: 1.3, 
                  color: "#818cf8",
                  y: -1,
                  transition: { duration: 0.15 } 
                }}
                className="inline-block transition-transform duration-100"
              >
                {char}
              </motion.span>
            ))}
          </h1>
          <p className="text-[9px] text-[#818cf8] font-bold uppercase tracking-widest mt-0.5">STUDY RUNWAY</p>
        </div>
      </div>

      {/* Main Browse Links */}
      <div className="space-y-1 py-5 flex-grow overflow-y-auto">
        <p className="text-[10px] uppercase font-bold tracking-widest text-[#ffffff30] px-3 pb-2 select-none">
          navigation hub
        </p>
        {navItems.map((item) => {
          const isActive = currentView === item.view && !selectedCategory && !selectedHistory;
          const finalActive = item.view === 'watch-history' ? selectedHistory : isActive;
          
          return (
            <button
              key={item.view}
              id={`sidebar-nav-${item.view}`}
              onClick={() => {
                onNavigate(item.view, null, item.view === 'watch-history');
                if (isOpen) onToggleMobile();
              }}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                finalActive 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' 
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}

        {/* Info & Legal Section */}
        <div className="space-y-1 py-4 border-t border-white/5 mt-5">
          <p className="text-[10px] uppercase font-bold tracking-widest text-[#ffffff30] px-3 pb-2 select-none">
            information
          </p>
          {infoItems.map((item) => {
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                id={`sidebar-nav-${item.view}`}
                onClick={() => {
                  onNavigate(item.view);
                  if (isOpen) onToggleMobile();
                }}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  isActive 
                    ? 'bg-white/5 text-white font-semibold border-l-2 border-indigo-550' 
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Security / Admin Panel Trigger */}
        {user?.isAdmin && (
          <div className="pt-4 border-t border-white/5 mt-2">
            <button
              id="sidebar-nav-admin"
              onClick={() => {
                onNavigate('admin');
                if (isOpen) onToggleMobile();
              }}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                currentView === 'admin'
                  ? 'bg-red-950/30 text-red-400 border border-red-500/20'
                  : 'text-red-400/80 hover:text-red-350 hover:bg-red-950/10'
              }`}
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Admin Panel</span>
            </button>
          </div>
        )}
      </div>

      {/* Footer / Auth State */}
      <div className="pt-4 border-t border-white/5 select-none">
        {user ? (
          <div className="space-y-3">
            <div className="glass p-3 rounded-xl flex items-center gap-3 border-indigo-500/20">
              {user.photoURL ? (
                <img 
                  id="user-avatar-sidebar"
                  src={user.photoURL} 
                  alt={user.displayName || 'Profile'} 
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full border border-white/10 object-cover shadow"
                />
              ) : (
                <div className="w-10 h-10 rounded-full premium-gradient flex items-center justify-center font-bold text-white text-xs shadow-md shadow-indigo-600/20">
                  {(user.displayName || user.email || 'U').substring(0, 1).toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {user.displayName || 'Student User'}
                </p>
                <p className="text-[10px] text-white/40 truncate">
                  {user.email}
                </p>
              </div>
            </div>
            
            <button
              id="sidebar-logout-btn"
              onClick={() => {
                onLogoutClick();
              }}
              className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold transition-all border border-white/5 text-stone-300 hover:text-white"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-[11px] text-[#ffffff50] leading-snug px-1 text-center font-sans">
              Sign in to save progress and save favorites.
            </p>
            <button
              id="sidebar-login-btn"
              onClick={() => {
                onLoginClick();
                if (isOpen) onToggleMobile();
              }}
              className="w-full flex items-center justify-center space-x-2 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors shadow-lg shadow-indigo-600/20 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Log In / Sign Up</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Permanent Side Drawer) */}
      <div className="hidden lg:block w-64 h-screen shrink-0 border-r border-white/5 fixed left-0 top-0 z-20">
        {sidebarContent}
      </div>

      {/* Mobile Drawer (Collapsible slide-out panel) */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onToggleMobile}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
              id="sidebar-mobile-backdrop"
            />

            {/* Sidebar drawer card */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10"
              id="sidebar-mobile-column"
            >
              {/* Mobile Close button */}
              <button
                id="sidebar-mobile-close-btn"
                onClick={onToggleMobile}
                className="absolute top-4 right-[-50px] p-2 bg-[#0a0a0a] border border-white/10 text-white hover:text-indigo-400 rounded-full transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
