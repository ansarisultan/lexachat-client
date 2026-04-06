import { Send, Smile, Paperclip, X, Image as ImageIcon, FileText, Loader2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

const QUICK_EMOJIS = ['😀', '😎', '👍', '🔥', '🚀', '✨', '❤️', '🎯'];
const MAX_ATTACHMENTS = 8;
const MAX_FILE_BYTES = 12 * 1024 * 1024;
const TEXT_EXTENSIONS = new Set([
  'txt',
  'md',
  'json',
  'csv',
  'js',
  'jsx',
  'ts',
  'tsx',
  'html',
  'css',
  'xml',
  'yml',
  'yaml',
  'log',
  'py',
  'java',
  'c',
  'cpp',
  'sql',
  'sh',
  'env'
]);
const ATTACHMENT_OPERATIONS = [
  { value: 'analyze', label: 'Analyze' },
  { value: 'summarize', label: 'Summarize' },
  { value: 'extract', label: 'Extract Key Points' },
  { value: 'compare', label: 'Compare Files' },
  { value: 'action_items', label: 'Action Items' }
];

const InputArea = ({
  onSendMessage,
  isLoading,
  disabled,
  isSessionMode = false,
  activeEditMessageIndex = null,
  onCancelEditPrompt
}) => {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [attachmentOperation, setAttachmentOperation] = useState('analyze');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [attachmentFeedback, setAttachmentFeedback] = useState(null);
  const [editContext, setEditContext] = useState(null);
  const [isMobileViewport, setIsMobileViewport] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });
  const fileInputRef = useRef(null);
  const textAreaRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const feedbackTimeoutRef = useRef(null);
  const isMobileLikeDevice = () => {
    if (typeof window === 'undefined') return false;
    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches;
    return Boolean(isCoarsePointer) || window.innerWidth < 768;
  };

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
      reader.readAsDataURL(file);
    });

  const showFeedback = (type, message) => {
    setAttachmentFeedback({ type, message });
    if (feedbackTimeoutRef.current) {
      clearTimeout(feedbackTimeoutRef.current);
    }
    feedbackTimeoutRef.current = setTimeout(() => setAttachmentFeedback(null), 3500);
  };

  useEffect(() => () => {
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
  }, []);

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB';
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  const getFileExtension = (name = '') => {
    const parts = name.toLowerCase().split('.');
    return parts.length > 1 ? parts.pop() : '';
  };

  const classifyFile = (file) => {
    const mime = file.type || '';
    const extension = getFileExtension(file.name);

    if (mime.startsWith('image/')) return 'image';
    if (mime === 'application/pdf') return 'pdf';
    if (mime.startsWith('text/') || TEXT_EXTENSIONS.has(extension)) return 'text';
    return null;
  };

  const processFiles = async (files = []) => {
    if (!files.length) return;
    if (disabled || isLoading) return;

    setIsProcessingFiles(true);
    let nextAttachments = [...attachments];
    let added = 0;
    const notes = [];

    for (const file of files) {
      if (nextAttachments.length >= MAX_ATTACHMENTS) {
        notes.push(`Attachment limit reached (${MAX_ATTACHMENTS}).`);
        break;
      }

      const duplicate = nextAttachments.some(
        (item) =>
          item.name === file.name &&
          item.size === file.size &&
          item.file?.lastModified === file.lastModified
      );
      if (duplicate) {
        notes.push(`${file.name} already attached.`);
        continue;
      }

      const category = classifyFile(file);
      if (!category) {
        notes.push(`${file.name} unsupported. Use image, PDF, or text/code files.`);
        continue;
      }

      if (file.size > MAX_FILE_BYTES) {
        notes.push(`${file.name} is larger than 12MB.`);
        continue;
      }

      let dataUrl = null;
      if (category === 'image') {
        try {
          dataUrl = await readFileAsDataUrl(file);
        } catch {
          notes.push(`Failed to read ${file.name}.`);
          continue;
        }
      }

      nextAttachments.push({
        id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
        category,
        file,
        dataUrl
      });
      added += 1;
    }

    setAttachments(nextAttachments);
    setIsProcessingFiles(false);

    if (added > 0 && notes.length > 0) {
      showFeedback('info', `${added} file(s) attached. ${notes[0]}`);
    } else if (added > 0) {
      showFeedback('success', `${added} file(s) attached.`);
    } else if (notes.length > 0) {
      showFeedback('error', notes[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((input.trim() || attachments.length > 0) && !isLoading && !disabled) {
      onSendMessage(input, attachments, {
        attachmentOperation,
        mode: isSessionMode ? 'session' : 'local',
        editTargetIndex: editContext
      });
      setInput('');
      setAttachments([]);
      setAttachmentFeedback(null);
      setEditContext(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      requestAnimationFrame(() => {
        if (textAreaRef.current && !isMobileLikeDevice()) textAreaRef.current.focus();
      });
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
      setTimeout(() => {
        onSendMessage(text);
        setInput('');
      }, 120);
    };

    window.addEventListener('examplePrompt', handleExamplePrompt);
    return () => window.removeEventListener('examplePrompt', handleExamplePrompt);
  }, [onSendMessage]);

  useEffect(() => {
    if (!disabled && !isLoading && textAreaRef.current && !isMobileLikeDevice()) {
      textAreaRef.current.focus();
    }
  }, [disabled, isLoading]);

  useEffect(() => {
    const el = textAreaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 104)}px`;
  }, [input]);

  useEffect(() => {
    const handleEditPrompt = (event) => {
      const text = event?.detail?.text || '';
      const index = Number.isInteger(event?.detail?.index) ? event.detail.index : null;
      setInput(text);
      setEditContext(index);
      requestAnimationFrame(() => {
        if (textAreaRef.current) {
          textAreaRef.current.focus();
          const cursor = text.length;
          textAreaRef.current.setSelectionRange(cursor, cursor);
        }
      });
    };

    window.addEventListener('editPrompt', handleEditPrompt);
    return () => window.removeEventListener('editPrompt', handleEditPrompt);
  }, []);

  useEffect(() => {
    if (activeEditMessageIndex === null) {
      setEditContext(null);
    }
  }, [activeEditMessageIndex]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => setIsMobileViewport(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleAttachmentClick = () => {
    if (!isLoading && !disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (event) => {
    const files = Array.from(event.target.files || []);
    await processFiles(files);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePaste = async (event) => {
    const clipboardItems = Array.from(event.clipboardData?.items || []);
    const files = clipboardItems
      .filter((item) => item.kind === 'file')
      .map((item) => item.getAsFile())
      .filter(Boolean);

    if (files.length === 0) return;
    event.preventDefault();
    await processFiles(files);
  };

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const clearAttachments = () => {
    setAttachments([]);
    setAttachmentFeedback(null);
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

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!disabled && !isLoading) setIsDragActive(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragActive(false);
    }
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setIsDragActive(false);
    const droppedFiles = Array.from(event.dataTransfer?.files || []);
    await processFiles(droppedFiles);
  };

  const totalAttachmentBytes = attachments.reduce((sum, file) => sum + (file.size || 0), 0);
  const shouldPinToBottom = isSessionMode && isMobileViewport;

  return (
    <div
      className={`bg-transparent border-transparent px-2 sm:px-3 animate-soft-rise shrink-0 ${
        shouldPinToBottom
          ? 'fixed bottom-0 left-0 right-0 z-40 pb-[calc(max(env(safe-area-inset-bottom),0.5rem)+0.35rem)]'
          : 'sticky bottom-0 z-20 pb-2 sm:pb-[calc(max(env(safe-area-inset-bottom),0.35rem)+0.25rem)]'
      }`}
    >
      <div className="max-w-[920px] mx-auto">
  
        <form
          onSubmit={handleSubmit}
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`lexa-composer-shell relative rounded-[26px] border backdrop-blur-xl px-2.5 py-2 sm:px-3 sm:py-2.5 shadow-[0_18px_45px_-30px_rgba(0,229,255,0.55)] transition-all duration-200 ${
            isDragActive
              ? 'border-electric-cyan/60 bg-card-bg/95 ring-2 ring-electric-cyan/30'
              : 'border-white/15 bg-card-bg/85'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf,.txt,.md,.json,.csv,.js,.jsx,.ts,.tsx,.html,.css,.xml,.yml,.yaml,.log,.py,.java,.c,.cpp,.sql,.sh,.env"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />

          {editContext !== null && (
            <div className="mb-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200 flex items-center justify-between gap-2">
              <span>Editing previous prompt and generating a new response version.</span>
              <button
                type="button"
                onClick={() => {
                  setEditContext(null);
                  onCancelEditPrompt?.();
                }}
                className="text-amber-100 hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>
          )}

          {attachments.length > 0 && (
            <div className="mb-2 rounded-2xl border border-white/10 bg-secondary-bg/60 p-2">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-xs text-gray-300">
                  {attachments.length}/{MAX_ATTACHMENTS} attached • {formatFileSize(totalAttachmentBytes)}
                </p>

                <div className="flex items-center gap-2">
                  <label className="text-xs text-gray-400">Task</label>
                  <select
                    value={attachmentOperation}
                    onChange={(e) => setAttachmentOperation(e.target.value)}
                    className="rounded-md border border-white/15 bg-card-bg/90 px-2 py-1 text-xs text-gray-200 outline-none focus:border-electric-cyan/40"
                  >
                    {ATTACHMENT_OPERATIONS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={clearAttachments}
                    className="text-xs text-gray-400 hover:text-red-300 transition-colors"
                  >
                    Clear all
                  </button>
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {attachments.map((file) => (
                  <div
                    key={file.id}
                    className="min-w-[140px] sm:min-w-[180px] max-w-[180px] sm:max-w-[220px] flex items-center gap-2 rounded-xl border border-white/10 bg-card-bg/80 px-2 py-2"
                  >
                    {file.category === 'image' && file.dataUrl ? (
                      <img
                        src={file.dataUrl}
                        alt={file.name}
                        className="h-9 w-9 rounded-lg object-cover border border-white/10"
                      />
                    ) : (
                      <div className="h-9 w-9 rounded-lg border border-white/10 bg-secondary-bg/80 grid place-items-center">
                        <FileText className="w-4 h-4 text-electric-cyan" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-200 truncate">{file.name}</p>
                      <p className="text-[11px] text-gray-400 flex items-center gap-1">
                        {file.category === 'image' ? <ImageIcon className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                        {formatFileSize(file.size)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeAttachment(file.id)}
                      className="h-6 w-6 rounded-full border border-white/15 bg-secondary-bg/80 grid place-items-center text-gray-400 hover:text-red-300 transition-colors"
                      title="Remove file"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {showEmojiPicker && (
            <div
              ref={emojiPickerRef}
              className="mb-2 w-fit max-w-[260px] sm:max-w-none rounded-xl border border-electric-cyan/20 bg-card-bg/95 p-2 backdrop-blur-sm"
            >
              <div className="grid grid-cols-4 gap-1.5">
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => addEmoji(emoji)}
                    className="rounded-md px-2 py-1 text-xs text-gray-200 hover:bg-white/10 transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="relative flex items-end gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleAttachmentClick}
              disabled={disabled || isLoading}
              className="h-9 w-9 sm:h-10 sm:w-10 md:h-11 md:w-11 rounded-full bg-secondary-bg/90 border border-white/15 hover:border-electric-cyan/40 transition-colors grid place-items-center flex-shrink-0 disabled:opacity-50"
              title="Attach file"
            >
              {isProcessingFiles ? (
                <Loader2 className="w-4 h-4 md:w-5 md:h-5 text-gray-300 animate-spin" />
              ) : (
                <Paperclip className="w-4 h-4 md:w-5 md:h-5 text-gray-300" />
              )}
            </button>

            <div className="relative flex-1">
              <textarea
                ref={textAreaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onPaste={handlePaste}
                onKeyDown={handleKeyPress}
                placeholder="Message LexaChat..."
                className="w-full border border-white/15 text-gray-100 placeholder-gray-400 focus:outline-none focus:border-electric-cyan/60 focus:ring-2 focus:ring-electric-cyan/20 resize-none transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base bg-secondary-bg/90 rounded-[22px] py-2.5 sm:py-3 px-4 pr-16 sm:pr-20 min-h-[44px] max-h-[104px]"
                rows="1"
                disabled={isLoading || disabled}
                style={{ minHeight: '44px', maxHeight: '104px', overflowY: 'auto' }}
              />

              <button
                type="submit"
                disabled={isLoading || (!input.trim() && attachments.length === 0) || disabled}
                className="absolute right-1.5 sm:right-2 bottom-2 flex items-center justify-center h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-gradient-to-r from-electric-cyan to-neon-purple hover:from-electric-cyan/90 hover:to-neon-purple/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 active:scale-95 shadow-lg shadow-electric-cyan/25"
                title="Send message"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowEmojiPicker((prev) => !prev)}
              className="h-9 w-9 sm:h-10 sm:w-10 md:h-11 md:w-11 rounded-full bg-secondary-bg/90 border border-white/15 hover:border-electric-cyan/40 transition-colors grid place-items-center flex-shrink-0"
              title="Emoji"
            >
              <Smile className="w-4 h-4 md:w-5 md:h-5 text-gray-300" />
            </button>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-gray-500 px-1">
            <span className="truncate pr-2">
              {isDragActive ? 'Drop files to attach' : 'Enter to send • Shift+Enter for new line • Paste files to attach'}
            </span>
            <span className="whitespace-nowrap">{isSessionMode ? 'Cloud sync on' : 'Local mode'}</span>
          </div>

          {attachmentFeedback && (
            <div
              className={`mt-2 rounded-lg px-2 py-1.5 text-xs ${
                attachmentFeedback.type === 'error'
                  ? 'bg-red-500/10 text-red-300 border border-red-500/20'
                  : attachmentFeedback.type === 'success'
                  ? 'bg-green-500/10 text-green-300 border border-green-500/20'
                  : 'bg-electric-cyan/10 text-electric-cyan border border-electric-cyan/25'
              }`}
            >
              {attachmentFeedback.message}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default InputArea;
