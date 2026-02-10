
export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface ChatState {
  messages: Message[];
  isOpen: boolean;
  isTyping: boolean;
  input: string;
}
