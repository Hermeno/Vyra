export type SupaUser = {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, any> | null;
  app_metadata?: Record<string, any> | null;
  [key: string]: any;
};

export type FollowerRow = {
  id?: string;
  follower_id: string;
  following_id: string;
  created_at?: string;
};

export type MessageRow = {
  id?: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at?: string;
};

export type ChatMessage = {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
};
