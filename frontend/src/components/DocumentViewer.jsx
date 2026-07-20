// DocumentViewer.jsx
import React, { useState } from 'react';
import { Eye, Download, FileText, Image, X } from 'lucide-react';
import { RECRUITMENT_API } from '../helpers/constants';

const DocumentViewer = ({ document, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [viewUrl, setViewUrl] = useState(null);
  const [isViewable, setIsViewable] = useState(false);

  const handleView = async () => {
    try {
      setLoading(true);
      const response = await RECRUITMENT_API.getViewUrl(document.s3Key, document.isGoogleDoc);
      
      if (response.success) {
        if (response.url) {
          window.open(response.url, '_blank');
        }
      }
    } catch (error) {
      console.error('Error viewing document:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      setLoading(true);
      const response = await RECRUITMENT_API.getDownloadUrl(document.s3Key, document.isGoogleDoc);
      
      if (response.success && response.url) {
        window.open(response.url, '_blank');
      }
    } catch (error) {
      console.error('Error downloading document:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleView}
        disabled={loading}
        className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm"
      >
        <Eye className="w-4 h-4" />
        View
      </button>
      <button
        onClick={handleDownload}
        disabled={loading}
        className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors text-sm"
      >
        <Download className="w-4 h-4" />
        Download
      </button>
    </div>
  );
};

export default DocumentViewer;