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

export type ViewState = 'hero' | 'truthLog' | 'processing' | 'results';
