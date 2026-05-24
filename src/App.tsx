import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  onSnapshot, 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp, 
  getDocs,
  enableNetwork,
  disableNetwork
} from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { db, auth, OperationType, handleFirestoreError } from './lib/firebase';
import { SEED_VIDEOS } from './lib/videoSeed';
import { Video, Category, ViewType, UserProfile } from './types';

// Structured interactive sub-components
import Sidebar from './components/Sidebar';
import VideoCard from './components/VideoCard';
import HeroBanner from './components/HeroBanner';
import YouTubePlayer from './components/YouTubePlayer';
import AuthModal from './components/AuthModal';
import AdminPanel from './components/AdminPanel';
import ConfirmationModal from './components/ConfirmationModal';

// Lucide Icons
import { 
  Search, 
  SlidersHorizontal, 
  TrendingUp, 
  Bell, 
  User, 
  Sparkles,
  Inbox,
  LogOut,
  ShieldCheck,
  ChevronRight,
  BookOpen,
  ArrowRight,
  Tv,
  Home,
  GraduationCap,
  Clock,
  Flame,
  Bookmark,
  Headphones,
  MessageSquare
} from 'lucide-react';

export default function App() {
  // Database catalog and loading state
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);

  // Authentication states
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  // Browsing UI views states
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedHistory, setSelectedHistory] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [activeLearningCategory, setActiveLearningCategory] = useState<Category | null>(null);
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  // Spotlight active media player
  const [watchedVideo, setWatchedVideo] = useState<Video | null>(null);

  // Student Watchlist (Persisted locally in browser cache)
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('edutube_watchlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Recently Viewed tracks (Persisted locally in browser cache)
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('edutube_recently_viewed');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Tracking viewed clicks function
  const handleWatchVideo = (video: Video) => {
    setWatchedVideo(video);
    if (video) {
      setRecentlyViewedIds(prev => {
        const withoutCurrent = prev.filter(id => id !== video.id);
        const updated = [video.id, ...withoutCurrent].slice(0, 15);
        try {
          localStorage.setItem('edutube_recently_viewed', JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
        return updated;
      });
    }
  };

  // Main custom dialog configuration states
  const [isConfirmSignOutOpen, setIsConfirmSignOutOpen] = useState(false);

  // Synchronize watchlist back to local storage
  useEffect(() => {
    try {
      localStorage.setItem('edutube_watchlist', JSON.stringify(watchlistIds));
    } catch (e) {
      console.error('Failed to cache watchlist id', e);
    }
  }, [watchlistIds]);

  // Auth Status Synchronizer
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setIsLoadingAuth(false);
      if (firebaseUser) {
        // Enforce exact requested credential security rule
        const isAdmin = firebaseUser.email === 'thepremanshu@gmail.com';
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || (isAdmin ? 'Platform Admin' : firebaseUser.email?.split('@')[0] || 'Student'),
          photoURL: firebaseUser.photoURL,
          isAdmin
        });
        
        // If logged in as admin, redirect to admin views immediately on request
        if (isAdmin) {
          setCurrentView('admin');
        }
      } else {
        setUser(null);
        if (currentView === 'admin') {
          setCurrentView('home');
        }
      }
    });

    return () => unsub();
  }, [currentView]);

  // Firestore Synchronizer
  useEffect(() => {
    const videosRef = collection(db, 'videos');
    
    const unsubscribe = onSnapshot(videosRef, (snapshot) => {
      const list: Video[] = [];
      snapshot.forEach((snapDoc) => {
        const data = snapDoc.data();
        list.push({
          id: snapDoc.id,
          title: data.title || '',
          channelName: data.channelName || '',
          youtubeUrl: data.youtubeUrl || '',
          videoId: data.videoId || '',
          category: data.category || 'JEE',
          description: data.description || '',
          views: data.views || 0,
          isTrending: !!data.isTrending,
          createdAt: data.createdAt || { seconds: Math.floor(Date.now() / 1000) },
          uploadedBy: data.uploadedBy || 'system'
        });
      });
      // Sort newest videos first by server creation timestamp or fallback
      list.sort((a, b) => {
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeB - timeA;
      });
      setVideos(list);
      setIsLoadingVideos(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'videos');
      setIsLoadingVideos(false);
    });

    return () => unsubscribe();
  }, []);

  // Watchlist Toggling Hook with auth login enforcement
  const handleToggleFavorite = (video: Video) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    setWatchlistIds(prev => 
      prev.includes(video.id) 
        ? prev.filter(id => id !== video.id)
        : [...prev, video.id]
    );
  };

  // Nav Switcher helper with instant scroll reset
  const handleNavigate = (view: ViewType, category: Category | null = null, watchHistory: boolean = false) => {
    setCurrentView(view);
    setSelectedCategory(category);
    setSelectedHistory(watchHistory);
    setSelectedChannel(null);
    // Clear search query unless it's requested
    setSearchQuery('');
    
    // Immediate top reset
    window.scrollTo({ top: 0 });
    const scrollArea = document.getElementById('main-content-scroll-area');
    if (scrollArea) {
      scrollArea.scrollTo({ top: 0 });
    }
  };

  // Page Scroll recovery effect to guarantee views open at starting position always
  useEffect(() => {
    window.scrollTo({ top: 0 });
    const scrollArea = document.getElementById('main-content-scroll-area');
    if (scrollArea) {
      scrollArea.scrollTo({ top: 0 });
    }
  }, [currentView, selectedCategory, selectedHistory]);

  // Sign out confirmation trigger
  const handleConfirmSignOut = async () => {
    setIsConfirmSignOutOpen(false);
    try {
      await signOut(auth);
      setUser(null);
      setCurrentView('home');
    } catch (e) {
      console.error('Authentication logout failed', e);
    }
  };

  // Add video via Admin Dashboard
  const handleAddVideo = async (videoData: Omit<Video, 'id' | 'createdAt'>): Promise<boolean> => {
    try {
      const colRef = collection(db, 'videos');
      await addDoc(colRef, {
        ...videoData,
        createdAt: serverTimestamp()
      });
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'videos');
      return false;
    }
  };

  // Delete video via Admin Dashboard
  const handleDeleteVideo = async (id: string): Promise<boolean> => {
    try {
      const docRef = doc(db, 'videos', id);
      await deleteDoc(docRef);
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `videos/${id}`);
      return false;
    }
  };

  // Profile icon header login handler
  const handleProfileHeaderClick = () => {
    if (user) {
      setIsConfirmSignOutOpen(true);
    } else {
      setIsAuthOpen(true);
    }
  };

  // Filter video rows logic based on browsing states
  const getBrowsedVideos = (): Video[] => {
    // Recently Viewed match
    if (currentView === 'recently-viewed') {
      return recentlyViewedIds
        .map(id => videos.find(v => v.id === id))
        .filter((v): v is Video => !!v);
    }

    let result = [...videos];

    // Filter by selectedChannel if set
    if (selectedChannel) {
      result = result.filter(v => v.channelName === selectedChannel);
    }

    // Search query matches
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(v => 
        v.title.toLowerCase().includes(query) ||
        v.channelName.toLowerCase().includes(query) ||
        v.category.toLowerCase().includes(query) ||
        v.description.toLowerCase().includes(query)
      );
    }

    // Nav Category match
    if (currentView === 'category' && selectedCategory) {
      result = result.filter(v => v.category === selectedCategory);
    }

    // Trending listing match
    if (currentView === 'trending' || selectedHistory === false && currentView === 'home' && searchQuery === '') {
      // In home browsing, we display general layout, but for specific trending view, restrict
    }
    
    if (currentView === 'trending') {
      result = result.filter(v => v.isTrending);
    }

    // Watchlist matches
    if (selectedHistory || currentView === 'watch-history') {
      result = result.filter(v => watchlistIds.includes(v.id));
    }

    return result;
  };

  const processedVideos = getBrowsedVideos();

  // Find a suitable Spotlight Hero video (defaults to trending or newest with AI & Dev)
  const getFeaturedVideo = (): Video | null => {
    const trending = videos.filter(v => v.isTrending);
    if (trending.length > 0) return trending[0];
    return videos.length > 0 ? videos[0] : null;
  };

  const featuredVideo = getFeaturedVideo();

  // Robust slideshow background image resolver with fallback to database videos or seeds
  const getBannerVideos = (): Video[] => {
    const trendingList = videos.filter(v => v.isTrending);
    if (trendingList.length > 0) return trendingList.slice(0, 5);
    
    if (videos.length > 0) return videos.slice(0, 5);
    
    // Fall back to seeds if database has not synchronized yet
    return SEED_VIDEOS.map((v, i) => ({
      ...v,
      id: `seed-${i}`,
      createdAt: { seconds: Math.floor(Date.now() / 1000) }
    })) as Video[];
  };

  const bannerVideos = getBannerVideos();

  // Category list items for browse pages
  const studyCategories: Category[] = ['JEE', 'NEET', 'Class 11', 'Class 12', 'AI & Development'];

  return (
    <div id="learning-platform-root" className="h-[100dvh] w-screen overflow-hidden bg-[#050505] text-white flex font-sans max-h-[100dvh] relative">
      
      {/* 1. Sidebar component layout - Desktop Only */}
      <div className="hidden lg:block">
        <Sidebar
          currentView={currentView}
          selectedCategory={selectedCategory}
          selectedHistory={selectedHistory}
          onNavigate={handleNavigate}
          user={user}
          onLogoutClick={() => setIsConfirmSignOutOpen(true)}
          onLoginClick={() => setIsAuthOpen(true)}
          isOpen={isMobileSidebarOpen}
          onToggleMobile={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
      </div>

      {/* 2. Main content display panels (Scrollable column with fixed 100vh viewport boundary) */}
      <div id="main-content-scroll-area" className="flex-grow flex flex-col min-w-0 lg:ml-64 relative bg-[#050505] h-full overflow-y-auto scroll-smooth">
        
        {/* Top Floating App Bar */}
        <header className="sticky top-0 z-30 flex flex-col sm:flex-row items-stretch sm:items-center justify-between px-6 py-4 bg-[#050505]/90 backdrop-blur-md border-b border-white/5 select-none gap-4">
          <div className="flex items-center space-x-4 flex-grow max-w-2xl">

            {/* Fully Animated Custom Logo (EduTube) with Premium Interactive Physics & Letter Hover Action */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              onClick={() => handleNavigate('home')}
              className="flex items-center space-x-3 cursor-pointer shrink-0 group select-none relative"
              title="Navigate to Home"
            >
              {/* Complex Neon Orbit / Portal Ring around Graduation Cap */}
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
                  
                  {/* Embedded high-speed scan line */}
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></span>
                </motion.div>
                
                {/* Orbiting tiny spark element */}
                <motion.span 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="absolute w-1.5 h-1.5 rounded-full bg-indigo-300 left-1/2 top-0 -translate-x-1/2 -mt-0.5 shadow-lg shadow-indigo-400"
                />
              </div>

              {/* Sophisticated Text Component */}
              <div className="flex flex-col text-left leading-none">
                <span className="text-sm font-black tracking-widest text-white group-hover:text-indigo-400 transition-colors uppercase flex items-center font-display">
                  {"EDUTUBE".split("").map((char, index) => (
                    <motion.span
                      key={index}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: index * 0.04,
                        ease: "easeOut"
                      }}
                      whileHover={{ 
                        scale: 1.35, 
                        color: "#818cf8",
                        y: -2,
                        transition: { duration: 0.15 } 
                      }}
                      className="inline-block transition-transform duration-200"
                    >
                      {char}
                    </motion.span>
                  ))}
                </span>
                <span className="text-[9px] font-bold tracking-widest text-[#818cf8] font-mono mt-0.5 uppercase">
                  ACADEMIC STUDY HUB
                </span>
              </div>
            </motion.div>

            {/* Custom Search Box */}
            <div className="relative flex-grow flex items-center">
              <input
                id="global-search-input"
                type="text"
                placeholder="Search calculus, chemistry, Next.js courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#111112] text-white border border-white/5 rounded-full text-xs placeholder-white/30 focus:outline-none focus:border-indigo-500/50 transition-colors"
                aria-label="Search videos"
              />
              <Search className="absolute left-3.5 text-white/30 w-4 h-4" />
            </div>
          </div>

          {/* Quick Shortcuts and Profiles */}
          <div className="flex items-center justify-end space-x-3 select-none shrink-0 self-end sm:self-center">
            {user?.isAdmin && (
              <span className="flex items-center gap-1 px-2.5 py-1 bg-red-950/40 border border-red-500/20 text-red-400 rounded-full text-[9px] uppercase font-bold tracking-wider leading-none">
                <ShieldCheck className="w-3 h-3 text-red-500" /> Admin
              </span>
            )}

            {user ? (
              // Logged in avatar controls
              <div className="flex items-center space-x-2">
                <button
                  id="profile-action-header-btn"
                  onClick={handleProfileHeaderClick}
                  className="p-1 px-3 bg-white/5 border border-white/5 hover:bg-white/10 text-white hover:text-indigo-300 rounded-full transition-all flex items-center space-x-2 text-xs font-semibold h-9 shadow"
                  title="Sign Out Account"
                >
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt="Student user" 
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover border border-white/10"
                    />
                  ) : (
                    <div className="w-5 h-5 rounded-full premium-gradient flex items-center justify-center font-bold text-white text-[9px]">
                      {user.displayName?.substring(0, 1).toUpperCase()}
                    </div>
                  )}
                  <span className="max-w-[80px] truncate">{user.displayName}</span>
                </button>
              </div>
            ) : (
              // Highlighted login button requested by user
              <motion.button
                id="header-login-button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setIsAuthOpen(true)}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-full text-xs font-black transition-all shadow-lg shadow-indigo-600/20 flex items-center space-x-1.5 cursor-pointer border border-indigo-500/20"
              >
                <User className="w-3.5 h-3.5" />
                <span>Log In</span>
              </motion.button>
            )}
          </div>
        </header>

        {/* Core Browsing Workspace */}
        <main className="flex-1 p-6 md:p-8 pb-24 lg:pb-10 max-w-7xl mx-auto w-full space-y-10">
          
          {/* A. If Loading initial Database, display animated skeleton */}
          {isLoadingVideos ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500" />
              <p className="text-xs text-white/40 uppercase tracking-widest font-mono">Initializing streaming database...</p>
            </div>
          ) : currentView === 'admin' && user?.isAdmin ? (
            /* B. Admin Dashboard Control Panel */
            <AdminPanel
              videos={videos}
              onAddVideo={handleAddVideo}
              onDeleteVideo={handleDeleteVideo}
              userId={user.uid}
            />
          ) : currentView === 'learning' ? (
            /* C. Syllabus category wise videos is present (Direct Learning) */
            <div className="space-y-12 text-left animate-none">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2 font-sans">
                  <BookOpen className="w-6 h-6 text-indigo-500" /> Learning Center
                </h3>
                <p className="text-xs text-white/40 font-sans">Examine organized study materials, curriculum tracks, and student classes.</p>
              </div>

              {/* Direct Learning Category navigation bar with sliding outline effect */}
              <div className="relative flex items-center gap-2.5 overflow-x-auto scrollbar-none select-none my-4 sticky top-16 bg-[#050505]/95 backdrop-blur-md z-10 py-2.5">
                <button
                  onClick={() => setActiveLearningCategory(null)}
                  className={`relative px-4 py-2 text-xs sm:text-[13px] font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer rounded-full border whitespace-nowrap ${
                    !activeLearningCategory 
                      ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.15)] font-extrabold' 
                      : 'border-white/5 bg-white/[0.02] text-white/50 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  All Academic Tracks
                </button>
                {studyCategories.map((c) => (
                  <button
                    key={c}
                    onClick={() => setActiveLearningCategory(c)}
                    className={`relative px-4 py-2 text-xs sm:text-[13px] font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer rounded-full border whitespace-nowrap ${
                      activeLearningCategory === c 
                        ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.15)] font-extrabold' 
                        : 'border-white/5 bg-white/[0.02] text-white/50 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Browse Category Track Lists sequentially, optionally filtered */}
              {studyCategories
                .filter((cat) => !activeLearningCategory || cat === activeLearningCategory)
                .map((cat) => {
                  const catVideos = videos.filter(v => v.category === cat);
                  return (
                    <div key={cat} className="space-y-4 pt-4">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-4 bg-indigo-500 rounded-full"></span>
                          <h4 className="text-xs font-bold tracking-widest text-[#a5b4fc] uppercase font-sans">
                            {cat} Lecture Track
                          </h4>
                          <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-white/40 font-mono">
                            {catVideos.length} tutorials
                          </span>
                        </div>
                      </div>

                      {catVideos.length === 0 ? (
                        <p className="text-xs text-white/30 font-sans italic py-4">No uploaded tutorials listed under this track yet.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                          {catVideos.map(video => (
                            <VideoCard
                              key={video.id}
                              video={video}
                              onWatchNow={handleWatchVideo}
                              isFavorite={watchlistIds.includes(video.id)}
                              onToggleFavorite={handleToggleFavorite}
                              onDeleteClick={user?.isAdmin ? (v) => handleDeleteVideo(v.id) : undefined}
                              isAdmin={user?.isAdmin}
                              onChannelClick={(channelName) => {
                                setSelectedChannel(channelName);
                                setCurrentView('home');
                                setSelectedCategory(null);
                                setSelectedHistory(false);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          ) : currentView === 'version' ? (
            /* D. Version Release Log */
            <div className="space-y-8 text-left animate-none max-w-4xl">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-xl font-black text-white uppercase tracking-tight font-display">App Version & Changelog</h3>
                <p className="text-xs text-white/40">Chronological list of platform design upgrades and optimizations.</p>
              </div>

              <div className="space-y-8 font-sans">
                {/* Active Version 1.0.0 */}
                <div className="relative pl-6 border-l-2 border-indigo-500 space-y-3">
                  <div className="absolute left-[-6px] top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-500 shadow shadow-indigo-500/50"></div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">v1.0.0</span>
                    <span className="text-xs text-white px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold uppercase text-[9px]">Active Stable Release</span>
                    <span className="text-[10px] text-white/40 font-mono ml-auto">May 2026</span>
                  </div>
                  <p className="text-sm font-semibold text-white pt-1">Cinematic Dark Theme & Comprehensive Curriculum indexer</p>
                  <div className="text-xs text-white/60 font-sans space-y-2 leading-relaxed">
                    <p>Designed a clean, ultra-slim, professional educational streaming experience built specifically for distraction-free classes:</p>
                    <ul className="list-disc list-inside space-y-1 pl-1 text-white/50 text-xs">
                      <li><strong className="text-white/80">Interactive Video Slideshow:</strong> Self-updating hero showcase presenting top academic streams.</li>
                      <li><strong className="text-white/80">Academic Tracks Filter:</strong> One-tap curated learning pathways for Class 11, Class 12, JEE, NEET, and AI development.</li>
                      <li><strong className="text-white/80">Sliding Nav Indicators:</strong> Modern physical micro-interactions for active categories.</li>
                      <li><strong className="text-white/80">Local Storage Bookmarks & Recent Log:</strong> Safely persists your active academic progress and history logs offline.</li>
                    </ul>
                  </div>
                </div>

                {/* Upcoming Version 1.0.1 */}
                <div className="relative pl-6 border-l-2 border-dashed border-white/10 space-y-3">
                  <div className="absolute left-[-6px] top-1.5 w-2.5 h-2.5 rounded-full bg-white/20"></div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-white/5 text-white/40 border border-white/5 font-mono">v1.0.1</span>
                    <span className="text-xs text-indigo-300 px-2 py-0.5 rounded bg-indigo-500/15 font-bold uppercase text-[9px]">Roadmap Major Update</span>
                    <span className="text-[10px] text-white/40 font-mono ml-auto">Pending Q3 Release</span>
                  </div>
                  <p className="text-sm font-semibold text-[#818cf8]">Integrated Digital Classroom Library, Support Ticket Helpdesk & Lectures Notes</p>
                  <div className="text-xs text-white/60 font-sans space-y-2 leading-relaxed">
                    <p>Planned feature upgrades prioritizing classroom study tools alongside video contents:</p>
                    <ul className="list-disc list-inside space-y-1 pl-1 text-white/50 text-xs">
                      <li><strong className="text-white/80">Support Ticket Helpdesk:</strong> A persistent client service help desk bubble (v1.0.1) to resolve stream bottlenecks, request syllabus tracks additions, or query course details instantly.</li>
                      <li><strong className="text-white/80">Premium Lecture Companion Notes Button:</strong> An elegant "Download Class Notes" button placed at the top of each video, delivering curated English syllabus summaries, formulas sheets, and high-yield study templates.</li>
                      <li><strong className="text-white/80">Interactive Homework Worksheets:</strong> Comprehensive practice assignments appended directly to active learning chapters.</li>
                      <li><strong className="text-white/80">Active Study Flashcards:</strong> Flip-cards built under lectures to quickly reinforce key nomenclature, physics equations, and calculus variables.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ) : currentView === 'disclaimer' ? (
            /* E. Academic Disclaimer Page */
            <div className="space-y-8 text-left animate-none max-w-4xl font-sans">
              <div className="border-b border-white/5 pb-5">
                <h3 className="text-xl font-bold text-white uppercase tracking-tight">Legal & Academic Disclaimer</h3>
                <p className="text-xs text-white/40">Terms of use, fair-use policies, and streaming content guidelines.</p>
              </div>

              <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-6 leading-relaxed text-xs md:text-sm text-white/70">
                <p>
                  EDUTUBE is an independent, non-commercial education platform designed purely to organize open-access academic tutorials for students. All course lectures are directly loaded and rendered dynamically using YouTube's standard official embedded iframe API. Ownership, branding, and copyright reside strictly with the certified YouTube creators, educators, and Google's content infrastructure partners.
                </p>
              </div>
            </div>
          ) : currentView === 'privacy' ? (
            /* F. Privacy Policy Page */
            <div className="space-y-8 text-left animate-none max-w-4xl font-sans text-xs md:text-sm">
              <div className="border-b border-white/5 pb-5">
                <h3 className="text-xl font-bold text-white uppercase tracking-tight font-sans">Data Protection & Privacy Policy</h3>
                <p className="text-xs text-white/40">Understand how study history, bookmarks, and account credentials are secured.</p>
              </div>

              <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-6 leading-relaxed text-white/70">
                <p>
                  Student study bookmark IDs or recently viewed cards are saved directly inside your computer's client-side browser cache (<code className="font-mono text-[11px] bg-white/5 px-1 py-0.5 rounded">localStorage</code>). These records are completely private, never shared with third-party companies, and can be cleared instantly by signing out or clearing browser data.
                </p>
              </div>
            </div>
          ) : (
            /* G. Student Viewing Experience */
            <div className="space-y-10">
              
              {/* Conditional Banner Spotlight with slideshow tracking */}
              {currentView === 'home' && searchQuery === '' && !selectedCategory && !selectedChannel && (
                <HeroBanner
                  trendingVideos={bannerVideos}
                  onPlay={handleWatchVideo}
                />
              )}

              {/* Browse Catalog Header (only shown when browsing/searching/viewing specific tracks) */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-white/5 select-none text-left">
                <div className="flex items-center gap-3">
                  <span className="w-1.5 h-6 bg-indigo-500 rounded-full shrink-0"></span>
                  <div className="text-left font-sans">
                    <h3 id="current-catalog-header-title" className="text-lg font-bold text-white tracking-tight flex items-center gap-2 uppercase">
                      {selectedChannel ? `Channel: ${selectedChannel}` :
                       currentView === 'home' && searchQuery ? `Search Results for "${searchQuery}"` : 
                       currentView === 'home' ? 'All Curated Lectures' :
                       currentView === 'trending' ? 'Global Trending Lectures' :
                       currentView === 'recent' ? 'Recently Uploaded Course' :
                       currentView === 'watch-history' ? 'Saved Study Watchlist' : 
                       currentView === 'recently-viewed' ? 'Study History' :
                       selectedCategory || 'Lectures'}
                    </h3>
                    <p className="text-xs text-[#ffffff40] font-sans mt-0.5">
                      {selectedChannel ? `Showing ${processedVideos.length} educational videos curated by ${selectedChannel}.` :
                       currentView === 'home' && searchQuery ? `Filtered index matched ${processedVideos.length} study lectures.` : 
                       currentView === 'watch-history' ? 'Your bookmarks saved directly inside this container.' :
                       'High quality concepts by India and globally recognized educators.'}
                    </p>
                    {selectedChannel && (
                      <button
                        onClick={() => setSelectedChannel(null)}
                        className="mt-2 px-3 py-1 bg-indigo-600/20 border border-indigo-500/30 hover:bg-indigo-500 hover:text-white rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider text-indigo-300 transition-all duration-300 flex items-center gap-1.5 cursor-pointer shadow-sm w-fit"
                      >
                        <span>Clear Channel Filter</span>
                        <span className="font-extrabold">✕</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline filter categories row on browser with sliding outline effect */}
                {currentView === 'home' && !searchQuery && (
                  <div className="relative flex items-center gap-2.5 overflow-x-auto scrollbar-none select-none py-1 max-w-full">
                    <button
                      onClick={() => handleNavigate('home')}
                      className={`relative px-4 py-2 text-xs sm:text-[13px] font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer rounded-full border whitespace-nowrap ${
                        !selectedCategory 
                          ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.15)] font-extrabold' 
                          : 'border-white/5 bg-white/[0.02] text-white/50 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      All Classes
                    </button>
                    {studyCategories.map((c) => (
                      <button
                        key={c}
                        onClick={() => handleNavigate('category', c)}
                        className={`relative px-4 py-2 text-xs sm:text-[13px] font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer rounded-full border whitespace-nowrap ${
                          selectedCategory === c 
                            ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.15)] font-extrabold' 
                            : 'border-white/5 bg-white/[0.02] text-white/50 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Rows layout / Grid display of videos */}
              {(currentView === 'watch-history' || currentView === 'recently-viewed') && !user ? (
                <div id="locked-section-screen" className="py-24 px-6 flex flex-col items-center justify-center space-y-6 border border-[#818cf8]/20 rounded-3xl bg-gradient-to-b from-[#818cf8]/5 to-transparent relative overflow-hidden text-center max-w-2xl mx-auto">
                  {/* Glowing background radial flare */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />
                  
                  <div className="mx-auto p-5 bg-indigo-500/10 text-indigo-300 rounded-3xl relative border border-indigo-500/20">
                    {currentView === 'watch-history' ? (
                      <Bookmark className="w-10 h-10 text-indigo-400 animate-pulse" />
                    ) : (
                      <Clock className="w-10 h-10 text-indigo-400 animate-pulse" />
                    )}
                    {/* Glowing padlock overlay */}
                    <div className="absolute -bottom-1 -right-1 bg-amber-500 text-black px-1.5 py-0.5 rounded-full text-[9px] font-black tracking-wide shadow-md uppercase border border-black">
                      🔒 LOCKED
                    </div>
                  </div>
                  <div className="space-y-2 text-center max-w-sm relative z-10 font-sans">
                    <h4 className="text-lg font-black text-white tracking-widest uppercase font-display">
                      {currentView === 'watch-history' ? 'Bookmarks Folder Locked' : 'Study History Locked'}
                    </h4>
                    <p className="text-xs sm:text-sm text-white/45 leading-relaxed font-sans">
                      {currentView === 'watch-history' 
                        ? 'Students can stream and browse all general resources freely. However, to save personal favorites and compile bookmarks, you must log in.'
                        : 'Keep track of your academic progress, finished lectures, and concept timestamps. Log in or create an account to activate your stream history.'}
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsAuthOpen(true)}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs sm:text-sm font-black uppercase tracking-widest cursor-pointer shadow-lg shadow-indigo-600/30 flex items-center space-x-2 animate-pulse"
                  >
                    <span>Log In to Unlock</span>
                    <span>→</span>
                  </motion.button>
                </div>
              ) : processedVideos.length === 0 ? (
                <div id="no-videos-placeholder" className="py-20 flex flex-col items-center justify-center space-y-4 border border-dashed border-white/5 rounded-3xl bg-white/[0.01]">
                  <div className="mx-auto p-4 bg-white/5 text-white/40 rounded-2xl">
                    <Inbox className="w-10 h-10" />
                  </div>
                  <div className="space-y-1.5 text-center">
                    <h4 className="text-sm font-bold text-white tracking-tight">No Lectures Found</h4>
                    <p className="text-xs text-white/40 font-sans max-w-sm">
                      {currentView === 'watch-history' 
                        ? "You haven't bookmarked any lectures yet. Save videos on cards to view here."
                        : "There are no courses matching those keywords. Try different keywords!"}
                    </p>
                  </div>
                </div>
              ) : (
                /* Multi list layout with 3 cols instead of 4 for larger 16:9 thumbnail viewages */
                <div className="space-y-10 text-left">
                                 {false ? (
                    <div className="space-y-16 select-none">
                      {/* Stats & Title Section */}
                      <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="space-y-8 text-left"
                      >
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/10 pb-6 gap-4 animate-none">
                          <div className="text-left space-y-2">
                            <h2 className="text-3xl md:text-4xl font-black text-white tracking-widest uppercase font-sans">
                              Academic Pathways
                            </h2>
                            <p className="text-sm md:text-base text-white/50 font-sans max-w-2xl leading-relaxed">
                              Access highly structured syllabus tracks, curate personalized course watchlists, and stream premium academic lectures with standard built-in theater controls.
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5 text-xs font-mono font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/15 px-4 py-2 rounded-full shrink-0 shadow-lg">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span>148,400+ Verified Students Active</span>
                          </div>
                        </div>

                        {/* Stats counters */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                          {[
                            { num: "148,000+", label: "Verified Students", desc: "Instantly connected globally" },
                            { num: "12,000+", label: "Academic lectures", desc: "Syllabus organized chapters" },
                            { num: "98.6%", label: "Satisfaction rate", desc: "Assessed by top reviewers" },
                            { num: "0% Fees", label: "Safe Harbour", desc: "Completely ad-free always" }
                          ].map((stat, i) => (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, scale: 0.95 }}
                              whileInView={{ opacity: 1, scale: 1 }}
                              viewport={{ once: true }}
                              transition={{ delay: i * 0.1, duration: 0.5 }}
                              whileHover={{ scale: 1.04, borderColor: "rgba(99, 102, 241, 0.45)" }}
                              className="p-6 rounded-2xl bg-[#09090b] border border-white/10 text-left transition-colors duration-300 shadow-xl border border-white/5"
                            >
                              <h3 className="text-2xl md:text-3xl font-black text-indigo-400 font-mono tracking-tight">{stat.num}</h3>
                              <p className="text-sm font-bold text-white mt-2 leading-tight">{stat.label}</p>
                              <p className="text-xs text-[#ffffff40] font-medium mt-1">{stat.desc}</p>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>

                      {/* Capabilities with view scroll reveal */}
                      <motion.div 
                        initial={{ opacity: 0, y: 35 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="space-y-6 pt-6"
                      >
                        <h3 className="text-xs sm:text-sm font-black tracking-widest text-[#ffffff60] uppercase text-left">
                          Platform Capabilities & Features
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {[
                            {
                              title: "Frictionless Local Cache",
                              desc: "No password leaks or complicated sign-on triggers. EduTube saves your bookmark lists and recently watched history locally inside your browser's private secure storage cache.",
                              accent: "from-blue-600/20 via-transparent to-transparent"
                            },
                            {
                              title: "Interactive Syllabus Streamer",
                              desc: "A built-in custom theater player. Write private notes and mark high-yield concept review timestamps directly alongside high-definition video materials.",
                              accent: "from-indigo-600/20 via-transparent to-transparent"
                            },
                            {
                              title: "Double Security Protection",
                              desc: "Admin configuration tools are tightly sealed under Firebase security rules. Students can access educational classes asynchronously with ultimate network buffer speeds.",
                              accent: "from-purple-600/20 via-transparent to-transparent"
                            }
                          ].map((feat, i) => (
                            <motion.div
                              key={i}
                              whileHover={{ y: -6, borderColor: "rgba(129, 140, 248, 0.35)", scale: 1.015 }}
                              className="flex flex-col justify-between p-7 rounded-2xl bg-gradient-to-br from-[#09090b] to-[#040404] border border-white/10 relative overflow-hidden text-left shadow-2xl transition-all duration-300 md:min-h-[180px]"
                            >
                              <div className={`absolute inset-0 bg-gradient-to-br ${feat.accent} opacity-40 pointer-events-none`} />
                              <div className="space-y-3 relative z-10">
                                <h4 className="text-base font-black text-white uppercase tracking-tight">{feat.title}</h4>
                                <p className="text-xs sm:text-sm text-white/55 leading-relaxed font-sans">{feat.desc}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>

                      {/* Explore pathways with view scroll reveal */}
                      <motion.div 
                        initial={{ opacity: 0, y: 35 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="space-y-8 pt-8"
                      >
                        <div className="flex items-center justify-between border-t border-white/10 pt-10">
                          <h3 className="text-xs sm:text-sm font-black tracking-widest text-[#ffffff60] uppercase text-left font-sans">
                            Explore Academic Pathways
                          </h3>
                          <span className="text-xs text-white/40 font-mono uppercase bg-white/5 px-3.5 py-1.5 rounded-lg border border-white/10 font-bold">
                            Direct Launch Catalog
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {[
                            {
                              cat: "JEE",
                              color: "from-blue-600/10 via-indigo-600/5 to-transparent",
                              borderColor: "hover:border-blue-500/40",
                              tag: "JEE Main & Advanced Arena",
                              desc: "Step inside premium preparation guides covering high score Physics vectors, Organic Chemistry mechanisms, and complex Advanced Calculus.",
                              btnColor: "bg-blue-600 hover:bg-blue-550 text-white shadow-blue-600/30",
                              badge: "Engineering Track"
                            },
                            {
                              cat: "NEET",
                              color: "from-rose-600/10 via-pink-600/5 to-transparent",
                              borderColor: "hover:border-rose-500/40",
                              tag: "NEET Medical Path",
                              desc: "Achieve distinction in medical entrance exams with detailed concept videos covering biological networks, zoology definitions, botany, and organic chemistry.",
                              btnColor: "bg-rose-600 hover:bg-rose-550 text-white shadow-rose-600/30",
                              badge: "Medical Track"
                            },
                        {
                          cat: "Class 11",
                          color: "from-amber-600/10 via-yellow-600/5 to-transparent",
                          borderColor: "hover:border-amber-500/40",
                          tag: "Class 11 Fundamentals",
                          desc: "Lay perfect groundwork in secondary mathematics, mechanical dynamics, and essential core chemistry rules for higher schooling boards.",
                          btnColor: "bg-[#d97706] hover:bg-[#b45309] text-white shadow-amber-600/30",
                          badge: "Senior Secondary"
                        },
                        {
                          cat: "Class 12",
                          color: "from-emerald-600/10 via-teal-600/5 to-transparent",
                          borderColor: "hover:border-emerald-500/40",
                          tag: "Class 12 Boards Core",
                          desc: "Prepare efficiently with high scoring board revisions, sample decoders, previous years' blueprints, and fast reference equations.",
                          btnColor: "bg-emerald-600 hover:bg-emerald-555 text-white shadow-emerald-500/30",
                          badge: "High Board Prep"
                        }
                      ].map((path, i) => (
                        <motion.div
                          key={i}
                          whileHover={{ scale: 1.02, y: -4 }}
                          className={`p-8 rounded-[24px] bg-gradient-to-r ${path.color} border border-white/10 flex flex-col justify-between gap-6 transition-all duration-300 ${path.borderColor} shadow-2xl text-left`}
                        >
                          <div className="space-y-3 text-left font-sans">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-mono font-bold bg-white/5 border border-white/10 px-3 py-1 rounded text-white/60 lowercase">
                                {path.badge}
                              </span>
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            </div>
                            <h4 className="text-xl font-black text-white uppercase tracking-tight">{path.tag}</h4>
                            <p className="text-xs sm:text-sm text-white/60 leading-relaxed font-sans">{path.desc}</p>
                          </div>

                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleNavigate('category', path.cat as Category)}
                            className={`w-full py-3.5 px-5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-widest flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg leading-none ${path.btnColor}`}
                          >
                            <span>Launch {path.cat} Syllabus</span>
                            <ArrowRight className="w-4 h-4" />
                          </motion.button>
                        </motion.div>
                      ))}

                      {/* AI Special Card spans full width */}
                      <motion.div
                        whileHover={{ scale: 1.015 }}
                        className="md:col-span-2 p-8 rounded-[24px] bg-gradient-to-r from-purple-600/10 via-violet-600/5 to-transparent border border-white/10 hover:border-purple-500/40 flex flex-col md:flex-row items-stretch justify-between gap-8 transition-all duration-300 shadow-2xl text-left"
                      >
                        <div className="space-y-4 text-left max-w-2xl font-sans">
                          <span className="text-[11px] font-mono font-bold bg-purple-500/10 border border-purple-500/15 px-3 py-1 rounded text-purple-300 uppercase">
                            Technology Track
                          </span>
                          <h4 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2">
                            <span>AI & Advanced Software Development</span>
                            <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
                          </h4>
                          <p className="text-xs sm:text-sm text-white/60 leading-relaxed font-sans">
                            Expand your skill set into coding modern fullstack TypeScript ecosystems, React state engine structures, next.js routing paradigms, and integrating high fidelity Artificial Intelligence / Large Language Models.
                          </p>
                        </div>

                        <div className="flex flex-col justify-center min-w-[240px]">
                          <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handleNavigate('category', 'AI & Development')}
                            className="w-full py-4 px-6 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white rounded-xl text-xs sm:text-sm font-black uppercase tracking-widest flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg shadow-purple-600/20"
                          >
                            <span>Initialize AI & Dev</span>
                            <ArrowRight className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </motion.div>                     
                    </div>
                  </motion.div>
                </div>
              ) : (
                    /* General unified grids for filtered searches, watchlists, or categories (3-columns for bigger 16:9 thumbnails) */
                    <div id="catalog-responsive-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {processedVideos.map((video) => (
                        <VideoCard
                          key={video.id}
                          video={video}
                          onWatchNow={handleWatchVideo}
                          isFavorite={watchlistIds.includes(video.id)}
                          onToggleFavorite={handleToggleFavorite}
                          onDeleteClick={user?.isAdmin ? (v) => handleDeleteVideo(v.id) : undefined}
                          isAdmin={user?.isAdmin}
                          onChannelClick={(channelName) => {
                            setSelectedChannel(channelName);
                            setCurrentView('home');
                            setSelectedCategory(null);
                            setSelectedHistory(false);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Footnotes scrolling section highlighted links requested by user */}
          <footer className="mt-20 pt-10 border-t border-white/5 select-none text-left">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-8 text-xs text-white/45 font-sans">
              <div className="space-y-2 text-left">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-black tracking-widest text-[#818cf8] uppercase font-display">EDUTUBE</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[9px] font-mono text-white/45">v1.0.0</span>
                </div>
                <p className="text-[11px] leading-relaxed max-w-sm text-white/40">
                  Empowering student excellence with verified academic material playlists compiled directly from standard YouTube resources. Built on strict fair-use guidelines.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 md:mt-0 font-medium font-sans">
                <button
                  onClick={() => handleNavigate('privacy')}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] uppercase tracking-wider font-bold cursor-pointer transition-all ${
                    currentView === 'privacy' 
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/25' 
                      : 'border-white/5 bg-white/5 text-indigo-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  Privacy Policy
                </button>
                <button
                  onClick={() => handleNavigate('version')}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] uppercase tracking-wider font-bold cursor-pointer transition-all ${
                    currentView === 'version' 
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/25' 
                      : 'border-white/5 bg-white/5 text-indigo-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  App Version Log
                </button>
                <button
                  onClick={() => handleNavigate('disclaimer')}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] uppercase tracking-wider font-bold cursor-pointer transition-all ${
                    currentView === 'disclaimer' 
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/25' 
                      : 'border-white/5 bg-[#111112]/40 text-indigo-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  Legal Disclaimer
                </button>
              </div>
            </div>
            <div className="border-t border-white/5 py-5 flex flex-col md:flex-row items-center justify-between text-[10px] text-white/30 font-mono gap-2 text-left">
              <span>© 2026 EduTube. Structured Academic Study Runway.</span>
              <span>Distraction-Free Platform</span>
            </div>
          </footer>
        </main>
      </div>

      {/* 3. Global Popups and Overlay Players */}

      {/* Auth Account trigger */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(email, display, photo, uid) => {
          // Sync auth state locally
          const isAdmin = email === 'thepremanshu@gmail.com';
          setUser({
            uid,
            email,
            displayName: display,
            photoURL: photo,
            isAdmin
          });
        }}
      />

      {/* Immersive Cinematic YouTube Frame Player */}
      <YouTubePlayer
        video={watchedVideo}
        onClose={() => setWatchedVideo(null)}
      />

      {/* Logout triggers dialog */}
      <ConfirmationModal
        isOpen={isConfirmSignOutOpen}
        title="Sign Out Confirmation"
        message="Are you sure you want to log out of EDUTUBE? You will need to sign in again to modify bookmarks or access administrative tools."
        confirmText="Confirm Sign Out"
        cancelText="Cancel"
        type="warning"
        onConfirm={handleConfirmSignOut}
        onCancel={() => setIsConfirmSignOutOpen(false)}
      />

      {/* Immersive Mobile Navigation Footer Bar - Floating Style to avoid native mobile browser cut-offs */}
      <div className="lg:hidden fixed bottom-4 left-4 right-4 h-15 bg-[#0a0a0c]/95 backdrop-blur-lg border border-white/10 flex items-center justify-around z-50 px-3 select-none shadow-[0_12px_36px_rgba(0,0,0,0.8)] rounded-2xl">
        {[
          { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" />, active: currentView === 'home' && !selectedCategory && !selectedHistory },
          { id: 'learning', label: 'Courses', icon: <GraduationCap className="w-5 h-5" />, active: currentView === 'learning' },
          { id: 'recently-viewed', label: 'History', icon: <Clock className="w-5 h-5" />, active: currentView === 'recently-viewed' },
          { id: 'trending', label: 'Trending', icon: <Flame className="w-5 h-5" />, active: currentView === 'trending' },
          { id: 'watch-history', label: 'Bookmarks', icon: <Bookmark className="w-5 h-5" />, active: currentView === 'watch-history' || selectedHistory }
        ].map((tab) => {
          return (
            <button
              key={tab.id}
              onClick={() => handleNavigate(tab.id as ViewType, null, tab.id === 'watch-history')}
              className={`flex flex-col items-center justify-center flex-grow py-1 transition-all relative ${
                tab.active 
                  ? 'text-indigo-400 font-extrabold scale-105' 
                  : 'text-white/40 hover:text-white/70 font-sans'
              }`}
              style={{ minHeight: '44px' }}
            >
              <div className={`p-1 rounded-full ${tab.active ? 'bg-indigo-500/10 text-indigo-400' : 'text-current'}`}>
                {tab.icon}
              </div>
              <span className="text-[9px] font-bold tracking-wider uppercase font-sans mt-0.5">
                {tab.label}
              </span>
              {tab.active && (
                <motion.div 
                  layoutId="activeMobileIndicator"
                  className="absolute bottom-1 w-1 h-1 rounded-full bg-indigo-500"
                />
              )}
            </button>
          )
        })}
      </div>

      {/* 4. Customer Support floating Widget */}
      <div className="fixed bottom-24 left-4 lg:bottom-6 lg:left-[17.5rem] z-40">
        <div className="relative">
          {/* Support Circle Button */}
          <motion.button
            id="support-floating-trigger"
            onClick={() => setIsSupportOpen(!isSupportOpen)}
            whileHover={{ scale: 1.1, rotate: 12 }}
            whileTap={{ scale: 0.9 }}
            className="w-12 h-12 rounded-full premium-gradient text-white flex items-center justify-center shadow-xl shadow-indigo-600/30 cursor-pointer border border-white/10 hover:border-indigo-400/50 transition-all duration-300 relative group"
            aria-label="Customer Support"
          >
            {/* Spinning background glowing ring */}
            <span className="absolute inset-0 rounded-full border border-dashed border-indigo-400 group-hover:animate-ping opacity-25"></span>
            <Headphones className="w-5 h-5 text-white filter drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.3)]" />
            
            {/* Notification Dot Badge */}
            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-indigo-500 rounded-full border-2 border-[#050505] animate-pulse"></span>
          </motion.button>

          {/* Support Popover Card */}
          <AnimatePresence>
            {isSupportOpen && (
              <>
                {/* Click backdrop to close */}
                <div 
                  className="fixed inset-0 z-40 bg-transparent" 
                  onClick={() => setIsSupportOpen(false)} 
                />
                <motion.div
                  id="support-popover-card"
                  initial={{ opacity: 0, scale: 0.9, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 15 }}
                  className="absolute bottom-16 left-0 w-72 p-5 bg-[#0a0a0b]/95 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl z-50 select-none text-left"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                        <MessageSquare className="w-4 h-4 text-indigo-400" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-white uppercase tracking-wider font-sans">Support Center</h4>
                        <span className="text-[9px] text-[#ffffff40] font-mono leading-none">Instant Student Support</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => setIsSupportOpen(false)}
                      className="text-white/40 hover:text-white transition-colors text-xs font-bold font-sans cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#ffffff10]">
                    <div className="bg-gradient-to-r from-indigo-500/10 to-transparent p-3 rounded-xl border border-indigo-500/15">
                      <p className="text-[11px] sm:text-xs text-white/80 leading-relaxed font-sans">
                        Our instant chatbot helper and human-educator support tickets are currently preparation-locked.
                      </p>
                      <p className="text-[10px] text-amber-400 font-bold mt-2 flex items-center gap-1 font-sans">
                         🚀 Coming Soon in Version- 1.0.1
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[9px] text-[#ffffff30] font-mono pt-1">
                      <span>Status: Offline Queue</span>
                      <span>v1.0.0 Stable</span>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
