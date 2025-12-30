'use client';

import React, { useState } from 'react';
import { Upload, Link, FileText, X } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { documentAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import './Document.css';

interface DocumentUploadProps {
  chatbotId: number;
  onSuccess: () => void;
  onClose: () => void;
}

type UploadType = 'pdf' | 'url' | 'text';

const DocumentUpload: React.FC<DocumentUploadProps> = ({ chatbotId, onSuccess, onClose }) => {
  const [uploadType, setUploadType] = useState<UploadType>('pdf');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [textName, setTextName] = useState('');
  const [loading, setLoading] = useState(false);

  const onDrop = async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];

    if (!file.type.includes('pdf')) {
      toast.error('Please upload a PDF file');
      return;
    }

    setLoading(true);

    try {
      await documentAPI.uploadPDF(chatbotId, file);
      toast.success('PDF uploaded and processed successfully!');
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to upload PDF');
    } finally {
      setLoading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    disabled: loading,
  });

  const handleURLSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!url) {
      toast.error('Please enter a URL');
      return;
    }

    setLoading(true);

    try {
      await documentAPI.uploadURL(chatbotId, url);
      toast.success('URL content processed successfully!');
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to process URL');
    } finally {
      setLoading(false);
    }
  };

  const handleTextSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!text || !textName) {
      toast.error('Please enter both name and text');
      return;
    }

    setLoading(true);

    try {
      await documentAPI.uploadText(chatbotId, text, textName);
      toast.success('Text processed successfully!');
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to process text');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Upload Training Data</h2>
          <button onClick={onClose} className="close-button">
            <X size={24} />
          </button>
        </div>

        <div className="upload-tabs">
          <button
            className={`tab ${uploadType === 'pdf' ? 'active' : ''}`}
            onClick={() => setUploadType('pdf')}
          >
            <Upload size={20} />
            PDF File
          </button>
          <button
            className={`tab ${uploadType === 'url' ? 'active' : ''}`}
            onClick={() => setUploadType('url')}
          >
            <Link size={20} />
            Website URL
          </button>
          <button
            className={`tab ${uploadType === 'text' ? 'active' : ''}`}
            onClick={() => setUploadType('text')}
          >
            <FileText size={20} />
            Text
          </button>
        </div>

        <div className="upload-content">
          {uploadType === 'pdf' && (
            <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
              <input {...getInputProps()} />
              <Upload size={48} />
              <p className="dropzone-text">
                {loading
                  ? 'Processing...'
                  : isDragActive
                  ? 'Drop your PDF here'
                  : 'Drag & drop a PDF file here, or click to select'}
              </p>
              <p className="dropzone-subtext">PDF files only, max 10MB</p>
            </div>
          )}

          {uploadType === 'url' && (
            <form onSubmit={handleURLSubmit} className="upload-form">
              <div className="form-group">
                <label htmlFor="url">Website URL</label>
                <input
                  id="url"
                  type="url"
                  className="input"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? 'Processing...' : 'Process URL'}
              </button>
            </form>
          )}

          {uploadType === 'text' && (
            <form onSubmit={handleTextSubmit} className="upload-form">
              <div className="form-group">
                <label htmlFor="textName">Document Name</label>
                <input
                  id="textName"
                  type="text"
                  className="input"
                  placeholder="My Document"
                  value={textName}
                  onChange={(e) => setTextName(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="text">Text Content</label>
                <textarea
                  id="text"
                  className="input textarea"
                  placeholder="Enter or paste your text here..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  disabled={loading}
                  rows={8}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? 'Processing...' : 'Process Text'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentUpload;
