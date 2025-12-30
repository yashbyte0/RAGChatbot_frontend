'use client';

import React, { useEffect, useState } from 'react';
import { Plus, MessageSquare, FileText, Code, Trash2 } from 'lucide-react';
import { useStore } from '@/lib/store';
import { chatbotAPI, documentAPI } from '@/lib/api';
import ChatInterface from './chat/ChatInterface';
import DocumentUpload from './documents/DocumentUpload';
import toast from 'react-hot-toast';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { chatbots, setChatbots, selectedChatbot, setSelectedChatbot, logout } = useStore();
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [showEmbedCode, setShowEmbedCode] = useState(false);
  const [documents, setDocuments] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'chat' | 'documents' | 'embed'>('chat');

  useEffect(() => {
    loadChatbots();
  }, []);

  useEffect(() => {
    if (selectedChatbot) {
      loadDocuments();
    }
  }, [selectedChatbot]);

  const loadChatbots = async () => {
    try {
      const data = await chatbotAPI.getAll();
      setChatbots(data);
      if (data.length > 0 && !selectedChatbot) {
        setSelectedChatbot(data[0]);
      }
    } catch (error) {
      toast.error('Failed to load chatbots');
    } finally {
      setLoading(false);
    }
  };

  const loadDocuments = async () => {
    if (!selectedChatbot) return;

    try {
      const data = await documentAPI.getChatbotDocuments(selectedChatbot.id);
      setDocuments(data);
    } catch (error) {
      toast.error('Failed to load documents');
    }
  };

  const handleCreateChatbot = async () => {
    const name = prompt('Enter chatbot name:');
    if (!name) return;

    try {
      const newChatbot = await chatbotAPI.create(name);
      setChatbots([...chatbots, newChatbot]);
      setSelectedChatbot(newChatbot);
      toast.success('Chatbot created successfully!');
    } catch (error) {
      toast.error('Failed to create chatbot');
    }
  };

  const handleDeleteChatbot = async (id: number) => {
    if (!confirm('Are you sure you want to delete this chatbot?')) return;

    try {
      await chatbotAPI.delete(id);
      const updatedChatbots = chatbots.filter((cb) => cb.id !== id);
      setChatbots(updatedChatbots);
      if (selectedChatbot?.id === id) {
        setSelectedChatbot(updatedChatbots[0] || null);
      }
      toast.success('Chatbot deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete chatbot');
    }
  };

  const getEmbedCode = () => {
    if (!selectedChatbot) return '';

    const widgetUrl = `${window.location.origin}/widget.html`;
    return `<iframe
  src="${widgetUrl}?apiKey=${selectedChatbot.api_key}"
  width="400"
  height="600"
  frameborder="0"
  style="position: fixed; bottom: 20px; right: 20px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);"
></iframe>`;
  };

  const copyEmbedCode = () => {
    navigator.clipboard.writeText(getEmbedCode());
    toast.success('Embed code copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="navbar-brand">
          <MessageSquare size={28} />
          <h1>RAG Chatbot</h1>
        </div>
        <button onClick={logout} className="btn btn-secondary">
          Logout
        </button>
      </nav>

      <div className="dashboard-content">
        <aside className="sidebar">
          <div className="sidebar-header">
            <h3>My Chatbots</h3>
            <button onClick={handleCreateChatbot} className="btn-icon">
              <Plus size={20} />
            </button>
          </div>

          <div className="chatbot-list">
            {chatbots.map((chatbot) => (
              <div
                key={chatbot.id}
                className={`chatbot-item ${selectedChatbot?.id === chatbot.id ? 'active' : ''}`}
                onClick={() => setSelectedChatbot(chatbot)}
              >
                <div className="chatbot-item-info">
                  <h4>{chatbot.name}</h4>
                  <p>{chatbot.is_active ? 'Active' : 'Inactive'}</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteChatbot(chatbot.id);
                  }}
                  className="btn-icon-danger"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            {chatbots.length === 0 && (
              <div className="empty-state">
                <p>No chatbots yet</p>
                <button onClick={handleCreateChatbot} className="btn btn-primary">
                  Create Your First Chatbot
                </button>
              </div>
            )}
          </div>
        </aside>

        <main className="main-content">
          {!selectedChatbot ? (
            <div className="empty-state-main">
              <MessageSquare size={64} />
              <h2>Select or create a chatbot to get started</h2>
            </div>
          ) : (
            <>
              <div className="content-tabs">
                <button
                  className={`tab ${activeTab === 'chat' ? 'active' : ''}`}
                  onClick={() => setActiveTab('chat')}
                >
                  <MessageSquare size={20} />
                  Chat
                </button>
                <button
                  className={`tab ${activeTab === 'documents' ? 'active' : ''}`}
                  onClick={() => setActiveTab('documents')}
                >
                  <FileText size={20} />
                  Documents ({documents.length})
                </button>
                <button
                  className={`tab ${activeTab === 'embed' ? 'active' : ''}`}
                  onClick={() => setActiveTab('embed')}
                >
                  <Code size={20} />
                  Embed
                </button>
              </div>

              <div className="tab-content">
                {activeTab === 'chat' && (
                  <ChatInterface
                    chatbotId={selectedChatbot.id}
                    chatbotName={selectedChatbot.name}
                  />
                )}

                {activeTab === 'documents' && (
                  <div className="documents-tab">
                    <div className="documents-header">
                      <h3>Training Documents</h3>
                      <button onClick={() => setShowUpload(true)} className="btn btn-primary">
                        <Plus size={20} />
                        Add Document
                      </button>
                    </div>

                    <div className="document-list">
                      {documents.map((doc) => (
                        <div key={doc.id} className="document-item">
                          <div className="document-info">
                            <FileText className="document-icon" size={24} />
                            <div className="document-details">
                              <h4>{doc.name}</h4>
                              <p className="document-meta">
                                {doc.type.toUpperCase()} • {doc.chunk_count} chunks
                              </p>
                            </div>
                          </div>
                          <span className={`status-badge status-${doc.status}`}>
                            {doc.status}
                          </span>
                        </div>
                      ))}

                      {documents.length === 0 && (
                        <div className="empty-state">
                          <FileText size={48} />
                          <p>No documents uploaded yet</p>
                          <button onClick={() => setShowUpload(true)} className="btn btn-primary">
                            Upload Your First Document
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'embed' && (
                  <div className="embed-tab">
                    <h3>Embed Chatbot on Your Website</h3>
                    <p>Copy and paste this code into your website&apos;s HTML:</p>

                    <div className="embed-code-container">
                      <pre className="embed-code">{getEmbedCode()}</pre>
                      <button onClick={copyEmbedCode} className="btn btn-primary">
                        Copy Code
                      </button>
                    </div>

                    <div className="embed-info">
                      <h4>API Key</h4>
                      <code className="api-key">{selectedChatbot.api_key}</code>
                      <p className="mt-2">Keep this key secure. It allows access to your chatbot.</p>
                    </div>

                    <div className="embed-preview">
                      <h4>Preview</h4>
                      <p>Your chatbot will appear as a fixed widget in the bottom-right corner of your website.</p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>

      {showUpload && selectedChatbot && (
        <DocumentUpload
          chatbotId={selectedChatbot.id}
          onSuccess={loadDocuments}
          onClose={() => setShowUpload(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;
