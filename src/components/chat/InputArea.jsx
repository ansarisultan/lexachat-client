import React, { useRef, useState, useEffect } from 'react';
import { Paperclip, ArrowUp, X, FileText, Image as ImageIcon } from 'lucide-react';

const ChatInputBar = ({ input, setInput, handleSubmit, handleKeyDown, isLoading, isCentered }) => {
  const [attachments, setAttachments] = useState([]);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const newAttachments = await Promise.all(
      files.map(async (file) => {
        let dataUrl = '';
        if (file.type?.startsWith('image/')) {
          try {
            dataUrl = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.onerror = () => resolve('');
              reader.readAsDataURL(file);
            });
          } catch {
            dataUrl = '';
          }
        }

        return {
          name: file.name,
          type: file.type || 'application/octet-stream',
          size: (file.size / 1024).toFixed(1) + ' KB',
          file: file,
          fileObj: file,
          dataUrl
        };
      })
    );

    setAttachments(prev => [...prev, ...newAttachments]);
    // Reset input so you can upload the same file again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <form 
      onSubmit={(e) => {
        e.preventDefault();
        if ((input.trim() || attachments.length > 0) && !isLoading) {
          // Pass attachments along with text
          handleSubmit(e, attachments); 
          setInput('');
          setAttachments([]);
        }
      }}
      className={`relative flex flex-col gap-2 bg-[#1A1A1A] border border-white/10 rounded-2xl shadow-2xl p-1.5 sm:p-2 focus-within:ring-1 focus-within:ring-white/20 transition-all ${isCentered ? 'w-full max-w-2xl mx-auto' : 'w-full'}`}
    >
      {/* Attachment Previews */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-1.5 sm:gap-2 px-1.5 sm:px-2 pt-1.5 sm:pt-2">
          {attachments.map((file, idx) => (
            <div key={idx} className="flex items-center gap-1.5 sm:gap-2 bg-[#121212] border border-white/10 rounded-lg px-2 py-1 sm:px-3 sm:py-1.5 text-xs text-gray-300">
              {file.type.includes('image') ? <ImageIcon className="w-3.5 h-3.5 text-blue-400" /> : <FileText className="w-3.5 h-3.5 text-green-400" />}
              <span className="truncate max-w-[80px] sm:max-w-[120px]">{file.name}</span>
              <span className="text-gray-500 text-[10px] sm:text-xs">{file.size}</span>
              <button type="button" onClick={() => removeAttachment(idx)} className="hover:text-red-400">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-end gap-1.5 sm:gap-2">
        <input 
          type="file" 
          multiple 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
        />
        <button 
          type="button" 
          onClick={() => fileInputRef.current?.click()} 
          className="p-1.5 sm:p-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors flex-shrink-0"
          title="Attach file or image"
        >
          <Paperclip className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, attachments)}
          placeholder="Ask LexaChat anything..."
          className="w-full max-h-[120px] sm:max-h-[200px] py-1.5 sm:py-2.5 bg-transparent text-[#E5E5E5] placeholder:text-gray-500 focus:outline-none resize-none overflow-y-auto text-[16px] leading-snug"
          rows={1}
        />

        <div className="flex items-center gap-1 flex-shrink-0">
          <button 
            type="submit" 
            disabled={(!input.trim() && attachments.length === 0) || isLoading} 
            className="p-1.5 sm:p-2.5 bg-[#E5E5E5] text-[#121212] rounded-xl hover:bg-white disabled:opacity-30 transition-all shadow-sm"
            title="Send message"
          >
            <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>
    </form>
  );
};

export { ChatInputBar };
export default ChatInputBar;
