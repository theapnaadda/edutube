import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Youtube, 
  Tag, 
  Layers, 
  Database, 
  Eye, 
  TrendingUp, 
  Trash2, 
  Check, 
  RefreshCw, 
  Sparkles,
  FileText,
  AlertCircle
} from 'lucide-react';
import { Video, Category } from '../types';
import ConfirmationModal from './ConfirmationModal';

interface AdminPanelProps {
  videos: Video[];
  onAddVideo: (videoData: Omit<Video, 'id' | 'createdAt'>) => Promise<boolean>;
  onDeleteVideo: (id: string) => Promise<boolean>;
  userId: string;
}

export default function AdminPanel({ videos, onAddVideo, onDeleteVideo, userId }: AdminPanelProps) {
  // Input fields state
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [title, setTitle] = useState('');
  const [channelName, setChannelName] = useState('');
  const [category, setCategory] = useState<Category>('JEE');
  const [description, setDescription] = useState('');
  const [isTrending, setIsTrending] = useState(false);
  const [formViews, setFormViews] = useState<string>('5000'); // Simulated start views
  
  // UI status state
  const [isFetchingInfo, setIsFetchingInfo] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Search in table state
  const [tableSearch, setTableSearch] = useState('');

  // Confirmation modal triggers
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [videoToDelete, setVideoToDelete] = useState<Video | null>(null);
  const [isConfirmAddOpen, setIsConfirmAddOpen] = useState(false);

  // Helper: Extract YouTube ID
  const extractVideoId = (url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  // Helper: Auto fetch details using noembed.com (CORS friendly oEmbed)
  const handleFetchYoutubeInfo = async () => {
    const videoId = extractVideoId(youtubeUrl);
    if (!videoId) {
      showStatus('Invalid YouTube URL. Please supply a valid watch path.', 'error');
      return;
    }

    setIsFetchingInfo(true);
    setStatusMessage(null);

    try {
      // Use noembed.com - fully free, CORS-friendly oEmbed helper for YouTube
      const targetUrl = `https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`;
      const res = await fetch(targetUrl);
      const data = await res.json();

      if (data && data.title) {
        setTitle(data.title);
        // Sometimes channel name has " - Topic" or we clean it up
        setChannelName(data.author_name || 'YouTube Educator');
        showStatus('Video data successfully gathered from YouTube oEmbed API!', 'success');
      } else {
        showStatus('YouTube data could not be fetched automatically. Please fill details manually.', 'warning' as any);
      }
    } catch (err) {
      console.error('oEmbed fetch error', err);
      showStatus('oEmbed CORS Blocked or Offline. Please fill details manually below!', 'error');
    } finally {
      setIsFetchingInfo(false);
    }
  };

  const showStatus = (text: string, type: 'success' | 'error') => {
    setStatusMessage({ text, type });
    setTimeout(() => {
      setStatusMessage(null);
    }, 5000);
  };

  // Submit trigger
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const videoId = extractVideoId(youtubeUrl);
    if (!videoId) {
      showStatus('Invalid YouTube URL.', 'error');
      return;
    }
    if (!title || !channelName) {
      showStatus('Please supply title and channel name.', 'error');
      return;
    }

    setIsConfirmAddOpen(true);
  };

  // Execute Add Video
  const executeAddVideo = async () => {
    setIsConfirmAddOpen(false);
    setIsSubmitting(true);
    try {
      const videoId = extractVideoId(youtubeUrl)!;
      const success = await onAddVideo({
        title,
        channelName,
        youtubeUrl,
        videoId,
        category,
        description,
        views: parseInt(formViews) || Math.floor(Math.random() * 10000) + 1000,
        isTrending,
        uploadedBy: userId
      });

      if (success) {
        // Reset form
        setYoutubeUrl('');
        setTitle('');
        setChannelName('');
         setDescription('');
        setIsTrending(false);
        setFormViews('5000');
        showStatus('Modern lecture video successfully uploaded to catalog!', 'success');
      } else {
        showStatus('Failed to upload video. Verify rules or connection.', 'error');
      }
    } catch (err: any) {
      showStatus(err.message || 'Operation failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Prompt
  const promptDeleteVideo = (video: Video) => {
    setVideoToDelete(video);
    setIsConfirmDeleteOpen(true);
  };

  // Execute Delete Video
  const executeDeleteVideo = async () => {
    if (!videoToDelete) return;
    setIsConfirmDeleteOpen(false);
    setIsSubmitting(true);
    try {
      const success = await onDeleteVideo(videoToDelete.id);
      if (success) {
        showStatus('Lecture successfully removed from the database.', 'success');
      } else {
        showStatus('Failure deleting video.', 'error');
      }
    } catch (err: any) {
      showStatus(err.message || 'Operation failed.', 'error');
    } finally {
      setIsSubmitting(false);
      setVideoToDelete(null);
    }
  };

  // Dashboard Stats Calculations
  const totalLectures = videos.length;
  const totalViews = videos.reduce((acc, v) => acc + (v.views || 0), 0);
  const trendingLectures = videos.filter(v => v.isTrending).length;

  const filteredCatalog = videos.filter(video => 
    video.title.toLowerCase().includes(tableSearch.toLowerCase()) ||
    video.channelName.toLowerCase().includes(tableSearch.toLowerCase()) ||
    video.category.toLowerCase().includes(tableSearch.toLowerCase())
  );

  return (
    <div id="admin-panel-container" className="space-y-8 select-none text-left">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-white/5">
        <div>
          <h2 id="admin-dashboard-title" className="text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-2 uppercase">
            <Layers className="w-6 h-6 text-indigo-500 shrink-0" /> Administrative Dashboard
          </h2>
          <p className="text-xs text-white/40 font-sans mt-1">
            Publish educational YouTube lectures, organize modules, and monitor study playlists.
          </p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div id="stat-[lectures]" className="p-5 rounded-xl bg-[#0a0a0a] border border-white/5 flex items-center space-x-4">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-white/40 uppercase tracking-wider font-bold">Total Lectures</p>
            <h4 className="text-lg font-bold text-white">{totalLectures}</h4>
          </div>
        </div>

        <div id="stat-[views]" className="p-5 rounded-xl bg-[#0a0a0a] border border-white/5 flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-white/40 uppercase tracking-wider font-bold">Student views</p>
            <h4 className="text-lg font-bold text-white">{totalViews.toLocaleString()}</h4>
          </div>
        </div>

        <div id="stat-[trending]" className="p-5 rounded-xl bg-[#0a0a0a] border border-white/5 flex items-center space-x-4">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-lg">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-white/40 uppercase tracking-wider font-bold">Trending Slots</p>
            <h4 className="text-lg font-bold text-white">{trendingLectures}</h4>
          </div>
        </div>
      </div>

      {statusMessage && (
        <motion.div
          id="admin-form-status"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl border flex items-center space-x-2 text-xs ${
            statusMessage.type === 'success' 
              ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-400' 
              : 'bg-red-950/20 border-red-500/20 text-red-400'
          }`}
        >
          {statusMessage.type === 'success' ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{statusMessage.text}</span>
        </motion.div>
      )}

      {/* Main Form and listing Row Split */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left column: Add video Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 bg-[#0a0a0a] border border-white/5 rounded-xl space-y-5">
            <h3 id="admin-add-card-title" className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-500" /> Create Video Lecture
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* YouTube link */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-bold text-white/40 font-sans flex justify-between">
                  <span>YouTube URL Link</span>
                  {youtubeUrl && (
                    <span className="text-[9px] text-indigo-400 font-bold lowercase">
                      {extractVideoId(youtubeUrl) ? `vid: ${extractVideoId(youtubeUrl)}` : 'unverified URL'}
                    </span>
                  )}
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-grow">
                    <input
                      id="input-[url]"
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      required
                      className="w-full pl-9 pr-3 py-2 bg-black border border-white/5 rounded-lg text-xs text-white placeholder-white/20 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                    <Youtube className="absolute left-3 top-3 w-3.5 h-3.5 text-white/20" />
                  </div>
                  <button
                    id="btn-fetch-info"
                    type="button"
                    disabled={isFetchingInfo || !youtubeUrl}
                    onClick={handleFetchYoutubeInfo}
                    className="px-3 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/5 disabled:opacity-40 disabled:hover:bg-white/5 disabled:text-white/40 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    title="Fetch title and channel details via oEmbed"
                  >
                    {isFetchingInfo ? <RefreshCw className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                    <span>Fetch</span>
                  </button>
                </div>
              </div>

              {/* Title input */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-bold text-white/40 font-sans">Video title</label>
                <input
                  id="input-[title]"
                  type="text"
                  placeholder="Integration Formulas, Advanced next-gen concepts"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 bg-black border border-white/5 rounded-lg text-xs text-white placeholder-white/20 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              {/* Channel and Selector Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider font-bold text-white/40 font-sans">Channel/Educator</label>
                  <input
                    id="input-[channelName]"
                    type="text"
                    placeholder="Physics Wallah, Karpathy"
                    value={channelName}
                    onChange={(e) => setChannelName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 bg-black border border-white/5 rounded-lg text-xs text-white placeholder-white/20 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider font-bold text-white/40 font-sans">Category</label>
                  <div className="relative">
                    <select
                      id="input-[category]"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Category)}
                      className="w-full px-3 py-2 bg-black border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500 transition-all appearance-none cursor-pointer"
                    >
                      <option value="JEE">JEE Mains/Adv</option>
                      <option value="NEET">NEET</option>
                      <option value="Class 11">Class 11 Boards</option>
                      <option value="Class 12">Class 12 Boards</option>
                      <option value="AI & Development">AI & Development</option>
                    </select>
                    <Tag className="absolute right-3 top-2.5 w-3.5 h-3.5 text-white/20 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Start Views configuration */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider font-bold text-white/40 font-sans">Initial views</label>
                  <input
                    id="input-[views]"
                    type="number"
                    value={formViews}
                    onChange={(e) => setFormViews(e.target.value)}
                    className="w-full px-3.5 py-2 bg-black border border-white/5 rounded-lg text-xs text-white placeholder-white/20 focus:outline-none"
                  />
                </div>

                {/* Trending status checkbox */}
                <div className="flex items-center space-x-3 h-full pt-5">
                  <input
                    type="checkbox"
                    id="input-[isTrending]"
                    checked={isTrending}
                    onChange={(e) => setIsTrending(e.target.checked)}
                    className="w-4 h-4 rounded bg-black border-white/10 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  <label htmlFor="input-[isTrending]" className="text-[10px] uppercase tracking-wider font-bold text-white/40 font-sans select-none cursor-pointer">
                    Set Trending
                  </label>
                </div>
              </div>

              {/* Description summary */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-bold text-white/40 font-sans flex items-center gap-1">
                  <FileText className="w-3 h-3" /> Lecture Notes / Description
                </label>
                <textarea
                  id="input-[description]"
                  rows={3}
                  placeholder="Topics, timestamps or brief course outline details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 bg-black border border-white/5 rounded-lg text-xs text-white placeholder-white/10 focus:outline-none focus:border-indigo-500 transition-colors font-sans resize-none"
                />
              </div>

              {/* Action Submit */}
              <button
                id="btn-add-lecture-submit"
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition-all shadow-lg hover:shadow-indigo-600/15 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Upload Lecture to Firestore</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right column: Table of currently uploaded videos */}
        <div className="lg:col-span-3 space-y-6">
          <div className="p-6 bg-[#0a0a0a] border border-white/5 rounded-xl flex flex-col h-full">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/5">
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <Database className="w-4 h-4 text-indigo-500" /> Lecture Catalog
              </h3>
              
              {/* Table search bar */}
              <input
                id="search-table"
                type="text"
                placeholder="Filter index table..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                className="px-3 py-1.5 bg-black border border-white/5 rounded-lg text-[10px] text-white placeholder-white/20 focus:outline-none"
              />
            </div>

            {/* List Table wrapper */}
            <div className="overflow-x-auto mt-4 flex-grow min-h-[300px]">
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-white/40 uppercase font-sans tracking-wide">
                    <th className="py-2.5 px-2 font-bold">Lecture Thumbnail</th>
                    <th className="py-2.5 px-3 font-bold">Title / Channel</th>
                    <th className="py-2.5 px-2 font-bold font-sans">Category</th>
                    <th className="py-2.5 px-2 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredCatalog.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-white/20 font-sans">
                        No lectures found matching options.
                      </td>
                    </tr>
                  ) : (
                    filteredCatalog.map((v) => (
                      <tr key={v.id} className="hover:bg-white/[0.01] group transition-colors">
                        <td className="py-2.5 px-2">
                          <img
                            src={`https://img.youtube.com/vi/${v.videoId}/mqdefault.jpg`}
                            alt={v.title}
                            referrerPolicy="no-referrer"
                            className="w-14 h-8 object-cover rounded border border-white/5"
                          />
                        </td>
                        <td className="py-2.5 px-3 max-w-[180px]">
                          <p className="font-bold text-white truncate">{v.title}</p>
                          <p className="text-white/40 mt-0.5 truncate">{v.channelName}</p>
                        </td>
                        <td className="py-2.5 px-2">
                          <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-black border border-white/5 text-white/60 uppercase">
                            {v.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          <button
                            id={`catalog-delete-btn-${v.id}`}
                            onClick={() => promptDeleteVideo(v)}
                            className="p-1.5 text-white/35 hover:text-red-400 hover:bg-red-500/10 rounded transition-all cursor-pointer"
                            title="Delete Video"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Action confirmation modals */}
      <ConfirmationModal
        isOpen={isConfirmAddOpen}
        title="Confirm New Video Upload"
        message={`Are you sure you want to add the video "${title}" under the category "${category}"? It will be instantly viewable for all online students.`}
        confirmText="Confirm Upload"
        cancelText="Cancel"
        type="info"
        isLoading={isSubmitting}
        onConfirm={executeAddVideo}
        onCancel={() => setIsConfirmAddOpen(false)}
      />

      <ConfirmationModal
        isOpen={isConfirmDeleteOpen}
        title="Confirm Video Deletion"
        message={`Warning: Are you absolutely sure you want to delete "${videoToDelete?.title}"? This will permanently wipe this lecture reference from the Firestore database and is completely irreversible.`}
        confirmText="Delete Permanently"
        cancelText="Keep Video"
        type="danger"
        isLoading={isSubmitting}
        onConfirm={executeDeleteVideo}
        onCancel={() => setIsConfirmDeleteOpen(false)}
      />
    </div>
  );
}
