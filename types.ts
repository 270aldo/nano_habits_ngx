export interface UserData {
  sleep: number;
  stress: number;
  nutrition: string;
  activity: string;
  focus: string;
}

export interface Message {
  role: 'user' | 'agent';
  text: string;
  type?: 'status' | 'protocol';
  action?: boolean;
}

// Added 'emailCapture' view for lead capture gate
export type ViewState = 'hero' | 'truthLog' | 'processing' | 'emailCapture' | 'results';

// Result data for sharing
export interface ResultData {
  id?: string;
  email?: string;
  userData: UserData;
  bioAnalysis?: string;
  bioAgeDecay: number;
  bioAgeOptimized: number;
  shareUrl?: string;
}
