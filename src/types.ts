export type Category = 'JEE' | 'NEET' | 'Class 11' | 'Class 12' | 'AI & Development';

export interface Video {
  id: string;
  title: string;
  channelName: string;
  youtubeUrl: string;
  videoId: string;
  category: Category;
  description: string;
  views: number;
  isTrending: boolean;
  createdAt: any; // Firebase Timestamp or ISO string
  uploadedBy: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isAdmin: boolean;
}

export type ViewType = 'home' | 'category' | 'trending' | 'recent' | 'admin' | 'watch-history' | 'learning' | 'version' | 'disclaimer' | 'privacy' | 'recently-viewed';
