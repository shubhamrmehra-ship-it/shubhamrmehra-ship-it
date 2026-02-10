
export interface MessageSource {
  title: string;
  uri: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  sources?: MessageSource[];
}

export interface ChatState {
  messages: Message[];
  isOpen: boolean;
  isTyping: boolean;
  input: string;
}
