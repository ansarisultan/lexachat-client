import { Send, Smile, Paperclip, X, Image as ImageIcon, FileText, Loader2, Wand2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import ImageGenerator from '../ImageGenerator.jsx';

const QUICK_EMOJIS = ['😀', '😎', '👍', '🔥', '🚀', '✨', '❤️', '🎯'];
const MAX_ATTACHMENTS = 8;
const MAX_FILE_BYTES = 12 * 1024 * 1024;
const TEXT_EXTENSIONS = new Set([
  'txt','md','json','csv','js','jsx','ts','tsx','html','css','xml',
  'yml','yaml','log','py','java','c','cpp','sql','sh','env'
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
  const [showImageGenerator, setShowImageGenerator] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 640
  );

  const fileInputRef = useRef(null);
  const textAreaRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const feedbackTimeoutRef = useRef(null);

  const isMobileLikeDevice = () => {
    if (typeof window === 'undefined') return false;
    return Boolean(window.matchMedia?.('(pointer: coarse)')?.matches) || window.innerWidth < 640;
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
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    feedbackTimeoutRef.current = setTimeout(() => setAttachmentFeedback(null), 3500);
  };

  useEffect(() => () => {
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => setIsMobile(window.innerWidth < 640);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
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
    if (!files.length || disabled || isLoading) return;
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
        (item) => item.name === file.name && item.size === file.size && item.file?.lastModified === file.lastModified
      );
      if (duplicate) { notes.push(`${file.name} already attached.`); continue; }

      const category = classifyFile(file);
      if (!category) { notes.push(`${file.name} unsupported. Use image, PDF, or text/code files.`); continue; }
      if (file.size > MAX_FILE_BYTES) { notes.push(`${file.name} is larger than 12MB.`); continue; }

      let dataUrl = null;
      if (category === 'image') {
        try { dataUrl = await readFileAsDataUrl(file); }
        catch { notes.push(`Failed to read ${file.name}.`); continue; }
      }

      nextAttachments.push({
        id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name, type: file.type || 'application/octet-stream',
        size: file.size, category, file, dataUrl
      });
      added += 1;
    }

    setAttachments(nextAttachments);
    setIsProcessingFiles(false);

    if (added > 0 && notes.length > 0) showFeedback('info', `${added} file(s) attached. ${notes[0]}`);
    else if (added > 0) showFeedback('success', `${added} file(s) attached.`);
    else if (notes.length > 0) showFeedback('error', notes[0]);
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
      setTimeout(() => { onSendMessage(text); setInput(''); }, 120);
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
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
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
    if (activeEditMessageIndex === null) setEditContext(null);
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

  const handleAttachmentClick = () => {
    if (!isLoading && !disabled && fileInputRef.current) fileInputRef.current.click();
  };

  const handleFileChange = async (event) => {
    const files = Array.from(event.target.files || []);
    await processFiles(files);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePaste = async (event) => {
    const clipboardItems = Array.from(event.clipboardData?.items || []);
    const files = clipboardItems.filter((item) => item.kind === 'file').map((item) => item.getAsFile()).filter(Boolean);
    if (files.length === 0) return;
    event.preventDefault();
    await processFiles(files);
  };

  const removeAttachment = (id) => setAttachments((prev) => prev.filter((item) => item.id !== id));
  const clearAttachments = () => { setAttachments([]); setAttachmentFeedback(null); };

  const addEmoji = (emoji) => {
    const textarea = textAreaRef.current;
    if (!textarea) { setInput((prev) => `${prev}${emoji}`); return; }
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
    if (!event.currentTarget.contains(event.relatedTarget)) setIsDragActive(false);
  };
  const handleDrop = async (event) => {
    event.preventDefault();
    setIsDragActive(false);
    const droppedFiles = Array.from(event.dataTransfer?.files || []);
    await processFiles(droppedFiles);
  };

  const handleImageGenerated = (imageData) => {
    const imageAttachment = {
      id: `generated-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: `generated-image-${Date.now()}.png`,
      type: 'image/png', size: 0, category: 'image',
      dataUrl: imageData.image, generated: true,
      prompt: imageData.prompt, model: imageData.model,
      dimensions: `${imageData.width}×${imageData.height}`
    };
    setAttachments(prev => [...prev, imageAttachment]);
    setShowImageGenerator(false);
    showFeedback('success', 'Image generated and attached!');
  };

  const totalAttachmentBytes = attachments.reduce((sum, file) => sum + (file.size || 0), 0);

  // On mobile: fixed bottom. On desktop: sticky.
  const wrapperClass = `
    shrink-0 z-30
    px-2 sm:px-3 md:px-4
    pb-[calc(max(env(safe-area-inset-bottom),8px)+4px)]
    ${isSessionMode && isMobile
      ? 'fixed bottom-0 left-0 right-0'
      : 'sticky bottom-0'
    }
  `;

  return (
    <div className={wrapperClass}>
      <div className="max-w-[760px] mx-auto">
        <form
          onSubmit={handleSubmit}
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            lexa-composer-shell relative
            rounded-2xl sm:rounded-[26px]
            border backdrop-blur-xl
            px-2 py-2 sm:px-3 sm:py-2.5
            shadow-[0_8px_32px_-12px_rgba(0,229,255,0.4)]
            transition-all duration-200
            ${isDragActive
              ? 'border-electric-cyan/60 bg-card-bg/95 ring-2 ring-electric-cyan/30'
              : 'border-white/10 bg-[rgba(11,18,32,0.92)]'
            }
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf,.txt,.md,.json,.csv,.js,.jsx,.ts,.tsx,.html,.css,.xml,.yml,.yaml,.log,.py,.java,.c,.cpp,.sql,.sh,.env"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Edit context banner */}
          {editContext !== null && (
            <div className="mb-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200 flex items-center justify-between gap-2">
              <span>Editing previous prompt.</span>
              <button
                type="button"
                onClick={() => { setEditContext(null); onCancelEditPrompt?.(); }}
                className="text-amber-100 hover:text-white transition-colors font-medium"
              >Cancel</button>
            </div>
          )}

          {/* Attachments */}
          {attachments.length > 0 && (
            <div className="mb-2 rounded-xl border border-white/10 bg-black/20 p-2">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-[11px] text-gray-400">
                  {attachments.length}/{MAX_ATTACHMENTS} files • {formatFileSize(totalAttachmentBytes)}
                </p>
                <div className="flex items-center gap-2">
                  {!isMobile && (
                    <>
                      <label className="text-[11px] text-gray-500">Task</label>
                      <select
                        value={attachmentOperation}
                        onChange={(e) => setAttachmentOperation(e.target.value)}
                        className="rounded-md border border-white/10 bg-black/30 px-2 py-0.5 text-[11px] text-gray-300 outline-none"
                      >
                        {ATTACHMENT_OPERATIONS.map((item) => (
                          <option key={item.value} value={item.value}>{item.label}</option>
                        ))}
                      </select>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={clearAttachments}
                    className="text-[11px] text-gray-500 hover:text-red-300 transition-colors"
                  >Clear</button>
                </div>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {attachments.map((file) => (
                  <div
                    key={file.id}
                    className="min-w-[120px] sm:min-w-[160px] max-w-[160px] sm:max-w-[200px] flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 flex-shrink-0"
                  >
                    {file.category === 'image' && file.dataUrl ? (
                      <img src={file.dataUrl} alt={file.name} className="h-8 w-8 rounded-md object-cover border border-white/10 flex-shrink-0" />
                    ) : (
                      <div className="h-8 w-8 rounded-md border border-white/10 bg-white/5 grid place-items-center flex-shrink-0">
                        <FileText className="w-3.5 h-3.5 text-electric-cyan" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-gray-200 truncate">{file.name}</p>
                      <p className="text-[10px] text-gray-500">
                        {file.generated ? 'AI Generated' : formatFileSize(file.size)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(file.id)}
                      className="w-5 h-5 rounded-full bg-white/5 grid place-items-center text-gray-500 hover:text-red-300 transition-colors flex-shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Emoji Picker */}
          {showEmojiPicker && (
            <div
              ref={emojiPickerRef}
              className="mb-2 w-fit rounded-xl border border-electric-cyan/20 bg-[rgba(11,18,32,0.98)] p-2 backdrop-blur-sm shadow-lg"
            >
              <div className="grid grid-cols-4 gap-1">
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => addEmoji(emoji)}
                    className="rounded-lg px-2 py-1.5 text-sm hover:bg-white/10 transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── MAIN INPUT ROW ── */}
          <div className="flex items-end gap-1.5 sm:gap-2">

            {/* Left action buttons */}
            <div className="flex items-center gap-1 flex-shrink-0 pb-1">
              {/* Attach */}
              <button
                type="button"
                onClick={handleAttachmentClick}
                disabled={disabled || isLoading}
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-white/5 border border-white/10 hover:border-electric-cyan/30 hover:bg-white/10 transition-all grid place-items-center disabled:opacity-40"
                title="Attach file"
              >
                {isProcessingFiles
                  ? <Loader2 className="w-3.5 h-3.5 text-gray-300 animate-spin" />
                  : <Paperclip className="w-3.5 h-3.5 text-gray-400" />
                }
              </button>

              {/* Image generator — hidden on very small screens, shown as label */}
              <button
                type="button"
                onClick={() => setShowImageGenerator(true)}
                disabled={disabled || isLoading}
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-gradient-to-br from-purple-500/15 to-pink-500/15 border border-purple-400/25 hover:border-purple-400/50 transition-all grid place-items-center disabled:opacity-40"
                title="Generate image with AI"
              >
                <Wand2 className="w-3.5 h-3.5 text-purple-300" />
              </button>
            </div>

            {/* Textarea */}
            <div className="relative flex-1 min-w-0">
              <textarea
                ref={textAreaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onPaste={handlePaste}
                onKeyDown={handleKeyPress}
                placeholder="Message LexaChat…"
                className="
                  w-full min-w-0
                  border border-white/10
                  text-gray-100 text-sm sm:text-[15px]
                  placeholder-gray-500
                  focus:outline-none focus:border-electric-cyan/50 focus:ring-1 focus:ring-electric-cyan/20
                  resize-none transition-all duration-200
                  disabled:opacity-40 disabled:cursor-not-allowed
                  bg-white/5
                  rounded-xl sm:rounded-2xl
                  py-2.5 px-3.5
                  pr-12 sm:pr-14
                  leading-relaxed
                "
                style={{ minHeight: '42px', maxHeight: '120px', overflowY: 'auto' }}
                rows={1}
                disabled={isLoading || disabled}
              />

              {/* Send button — inside textarea */}
              <button
                type="submit"
                disabled={isLoading || (!input.trim() && attachments.length === 0) || disabled}
                className="
                  absolute right-1.5 bottom-1.5
                  flex items-center justify-center
                  h-8 w-8 sm:h-9 sm:w-9
                  rounded-full
                  bg-gradient-to-br from-electric-cyan to-neon-purple
                  hover:from-electric-cyan/90 hover:to-neon-purple/90
                  disabled:opacity-40 disabled:cursor-not-allowed
                  transition-all duration-200 active:scale-95
                  shadow-md shadow-electric-cyan/20
                "
                title="Send message"
              >
                {isLoading
                  ? <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                }
              </button>
            </div>

            {/* Emoji button — right side */}
            <button
              type="button"
              onClick={() => setShowEmojiPicker((prev) => !prev)}
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-white/5 border border-white/10 hover:border-electric-cyan/30 hover:bg-white/10 transition-all grid place-items-center flex-shrink-0 pb-1 self-end mb-1"
              title="Emoji"
            >
              <Smile className="w-3.5 h-3.5 text-gray-400" />
            </button>
          </div>

          {/* Footer hint */}
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-gray-600 px-0.5">
            <span className="truncate">
              {isDragActive ? '📂 Drop files to attach' : isMobile ? 'Tap send ↑ to chat' : 'Enter to send • Shift+Enter for new line'}
            </span>
            <span className="whitespace-nowrap flex-shrink-0">{isSessionMode ? '☁️ Cloud' : '💾 Local'}</span>
          </div>

          {/* Feedback toast */}
          {attachmentFeedback && (
            <div className={`mt-1.5 rounded-lg px-2.5 py-1.5 text-[11px] ${
              attachmentFeedback.type === 'error'
                ? 'bg-red-500/10 text-red-300 border border-red-500/20'
                : attachmentFeedback.type === 'success'
                ? 'bg-green-500/10 text-green-300 border border-green-500/20'
                : 'bg-electric-cyan/10 text-electric-cyan border border-electric-cyan/20'
            }`}>
              {attachmentFeedback.message}
            </div>
          )}
        </form>
      </div>

      {showImageGenerator && (
        <ImageGenerator
          onImageGenerated={handleImageGenerated}
          onClose={() => setShowImageGenerator(false)}
        />
      )}
    </div>
  );
};

export default InputArea;
