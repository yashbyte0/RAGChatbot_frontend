import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Auth API
export const authAPI = {
  requestOTP: async (email: string) => {
    const response = await api.post('/auth/request-otp', { email });
    return response.data;
  },

  verifyOTP: async (email: string, otp_code: string) => {
    const response = await api.post('/auth/verify-otp', { email, otp_code });
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Chatbot API
export const chatbotAPI = {
  create: async (name: string) => {
    const response = await api.post('/chatbots', { name });
    return response.data;
  },

  getAll: async () => {
    const response = await api.get('/chatbots');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get(`/chatbots/${id}`);
    return response.data;
  },

  update: async (id: number, data: { name?: string; is_active?: boolean }) => {
    const response = await api.patch(`/chatbots/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    await api.delete(`/chatbots/${id}`);
  },
};

// Document API
export const documentAPI = {
  uploadPDF: async (chatbotId: number, file: File) => {
    const formData = new FormData();
    formData.append('chatbot_id', chatbotId.toString());
    formData.append('file', file);

    const response = await api.post('/documents/upload-pdf', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  uploadURL: async (chatbotId: number, url: string, name?: string) => {
    const response = await api.post('/documents/upload-url', {
      chatbot_id: chatbotId,
      url,
      name,
    });
    return response.data;
  },

  uploadText: async (chatbotId: number, text: string, name: string) => {
    const response = await api.post('/documents/upload-text', {
      chatbot_id: chatbotId,
      text,
      name,
    });
    return response.data;
  },

  getChatbotDocuments: async (chatbotId: number) => {
    const response = await api.get(`/documents/chatbot/${chatbotId}`);
    return response.data;
  },
};

// Chat API
export const chatAPI = {
  sendMessage: async (chatbotId: number, sessionId: string, message: string) => {
    const response = await api.post('/chat/query', {
      chatbot_id: chatbotId,
      session_id: sessionId,
      message,
    });
    return response.data;
  },

  sendPublicMessage: async (apiKey: string, sessionId: string, message: string) => {
    const response = await api.post('/chat/public/query', {
      api_key: apiKey,
      session_id: sessionId,
      message,
    });
    return response.data;
  },
};

export default api;
