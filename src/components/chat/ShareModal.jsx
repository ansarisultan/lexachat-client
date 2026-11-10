import React from 'react';
import { X, Link as LinkIcon, Eye, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';

const ShareModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm font-sans">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-[#121212] border border-white/10 rounded-2xl shadow-2xl p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-300">
            <LinkIcon className="w-4 h-4" /> Share this chat
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-gray-500 mb-6">Anyone with the link can view this conversation.</p>

        <div className="flex gap-2 mb-6">
          <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white/10 border border-white/20 text-white text-sm font-medium rounded-xl transition-colors">
            <Eye className="w-4 h-4" /> View only
          </button>
          <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-transparent border border-transparent text-gray-400 hover:text-white text-sm font-medium rounded-xl transition-colors">
            <MessageSquare className="w-4 h-4" /> Can chat
          </button>
        </div>

        <div className="flex items-center gap-2 bg-[#0A0A0A] border border-white/10 rounded-xl p-2">
          <input type="text" readOnly value="https://lexachat.online/share/abc-123" className="flex-1 bg-transparent text-sm text-gray-300 px-2 focus:outline-none" />
          <button className="px-4 py-2 bg-white text-black text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors">Copy</button>
        </div>
      </motion.div>
    </div>
  );
};

export default ShareModal;

