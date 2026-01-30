export enum NavigationTab {
  QUIZZES = 'QUIZZES',
  CHAT = 'CHAT',
  CHAT_ROOM = 'CHAT_ROOM',
  PROFILE = 'PROFILE',
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  category?: string;
  image?: string;
  questions: Question[];
}

export interface Message {
  id: string;
  senderId: string;
  senderName?: string;
  text: string;
  timestamp: number;
  isAi?: boolean;
}

export interface Chat {
  id: string;
  userName: string;
  lastMessage?: string;
  avatar?: string;
  messages: Message[];
}

export interface UserProfile {
  name: string;
  level: number;
  points: number;
  avatar?: string;
  quizzesCompleted?: number;
}
