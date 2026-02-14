import { Send, Smile, Paperclip } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

const QUICK_EMOJIS = ['😀', '😂', '😍', '🙏', '🔥', '🚀', '👍', '🎯', '💡', '✨', '✅', '🤝'];

const InputArea = ({ onSendMessage, isLoading, disabled }) => {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = useRef(null);
  const textAreaRef = useRef(null);
  const emojiPickerRef = useRef(null);

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
      reader.readAsDataURL(file);
    });

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((input.trim() || attachments.length > 0) && !isLoading && !disabled) {
      onSendMessage(input, attachments);
      setInput('');
      setAttachments([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };
  useEffect(() => {
  const handleExamplePrompt = (e) => {
    const text = e.detail.prompt;
    if (!text) return;

    setInput(text);

    // Auto send after short delay (natural feel)
    setTimeout(() => {
      onSendMessage(text);
      setInput('');
    }, 120);
  };

  window.addEventListener('examplePrompt', handleExamplePrompt);

  return () => {
    window.removeEventListener('examplePrompt', handleExamplePrompt);
  };
}, [onSendMessage]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleAttachmentClick = () => {
    if (!isLoading && !disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    const prepared = await Promise.all(
      files.map(async (file) => {
        const isImage = file.type.startsWith('image/');
        const isPdf = file.type === 'application/pdf';

        if (!isImage && !isPdf) return null;
        if (file.size > 10 * 1024 * 1024) return null;

        let dataUrl = null;
        if (isImage) {
          dataUrl = await readFileAsDataUrl(file);
        }

        return {
          id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          type: file.type,
          size: file.size,
          file,
          dataUrl,
        };
      })
    );

    const validFiles = prepared.filter(Boolean);
    if (validFiles.length === 0) return;

    setAttachments((prev) => [...prev, ...validFiles].slice(0, 5));
  };

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const addEmoji = (emoji) => {
    const textarea = textAreaRef.current;
    if (!textarea) {
      setInput((prev) => `${prev}${emoji}`);
      return;
    }

    const start = textarea.selectionStart || 0;
    const end = textarea.selectionEnd || 0;

    setInput((prev) => `${prev.slice(0, start)}${emoji}${prev.slice(end)}`);
    setShowEmojiPicker(false);

    requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + emoji.length;
      textarea.setSelectionRange(cursor, cursor);
    });
  };

  return (
  <div className="sticky bottom-0 z-20 bg-primary-bg/95 backdrop-blur-sm border-t border-white/10 px-3 pt-2 pb-[calc(env(safe-area-inset-bottom)+8px)] animate-soft-rise">

      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="relative">
          <div className="relative">
            <div className="flex items-center space-x-2 mb-2">
              <button
                type="button"
                onClick={handleAttachmentClick}
                className="p-2 rounded-lg bg-card-bg border border-gray-800 hover:border-electric-cyan/30 transition-colors hover-lift"
                title="Attach file"
              >
                <Paperclip className="w-5 h-5 text-gray-400" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,application/pdf"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => setShowEmojiPicker((prev) => !prev)}
                className="p-2 rounded-lg bg-card-bg border border-gray-800 hover:border-electric-cyan/30 transition-colors hover-lift"
                title="Emoji"
              >
                <Smile className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {showEmojiPicker && (
              <div
                ref={emojiPickerRef}
                className="mb-2 w-fit rounded-xl border border-electric-cyan/20 bg-card-bg/95 p-2 backdrop-blur-sm"
              >
                <div className="grid grid-cols-6 gap-1">
                  {QUICK_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => addEmoji(emoji)}
                      className="rounded-md px-2 py-1 text-lg hover:bg-white/10 transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {attachments.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-2">
                {attachments.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-2 rounded-lg border border-gray-700 bg-card-bg px-2 py-1 text-xs text-gray-300 max-w-[240px]"
                  >
                    {file.type.startsWith('image/') ? (
                      <img
                        src={file.dataUrl}
                        alt={file.name}
                        className="h-8 w-8 rounded object-cover border border-gray-700"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded border border-gray-700 bg-primary-bg/80 flex items-center justify-center text-[10px] font-semibold text-electric-cyan">
                        PDF
                      </div>
                    )}
                    <span className="max-w-[180px] truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(file.id)}
                      className="text-gray-400 hover:text-red-400"
                      title="Remove file"
                    >
                      x
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            <div className="relative flex items-center">
              <textarea
                ref={textAreaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Message LexaChat..."
                className="w-full bg-card-bg border border-gray-700 rounded-xl md:rounded-2xl py-3 md:py-4 px-4 md:px-6 pr-16 md:pr-20 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-electric-cyan/50 focus:ring-1 focus:ring-electric-cyan/20 resize-none transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
                rows="1"
                disabled={isLoading || disabled}
                style={{ minHeight: '48px', maxHeight: '120px' }}
              />
              
              <button
                type="submit"
                disabled={isLoading || (!input.trim() && attachments.length === 0) || disabled}
                className="absolute right-2 md:right-3 p-2 md:p-3 bg-gradient-to-r from-electric-cyan to-neon-purple rounded-lg md:rounded-xl hover:from-electric-cyan/90 hover:to-neon-purple/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 active:scale-95 shadow-lg"
                title="Send message"
              >
                {isLoading ? (
                  <div className="w-5 h-5 md:w-6 md:h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-5 h-5 md:w-6 md:h-6 text-white" />
                )}
              </button>
            </div>
          </div>
          
          <div className="mt-2 flex justify-between text-xs text-gray-500">
            <div className="flex space-x-3">
              <span className="hidden sm:inline">Press Enter to send</span>
              <span>Shift+Enter for new line</span>
            </div>
            <span className="text-xs">Chats saved locally</span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InputArea;
