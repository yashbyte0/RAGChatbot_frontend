import { create } from 'zustand';

interface User {
  id: number;
  email: string;
  is_verified: boolean;
}

interface Chatbot {
  id: number;
  name: string;
  api_key: string;
  is_active: boolean;
  created_at: string;
}

interface AppState {
  user: User | null;
  token: string | null;
  chatbots: Chatbot[];
  selectedChatbot: Chatbot | null;

  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setChatbots: (chatbots: Chatbot[]) => void;
  setSelectedChatbot: (chatbot: Chatbot | null) => void;
  logout: () => void;
  initializeToken: () => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  token: null,
  chatbots: [],
  selectedChatbot: null,

  initializeToken: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      set({ token });
    }
  },

  setUser: (user) => set({ user }),

  setToken: (token) => {
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('token', token);
      } else {
        localStorage.removeItem('token');
      }
    }
    set({ token });
  },

  setChatbots: (chatbots) => set({ chatbots }),

  setSelectedChatbot: (chatbot) => set({ selectedChatbot: chatbot }),

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
    set({ user: null, token: null, chatbots: [], selectedChatbot: null });
  },
}));
