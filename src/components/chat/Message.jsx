import React, { useState, useEffect } from 'react';
import { 
  Bot, Copy, Check, ThumbsUp, ThumbsDown, 
  Flag, Mail, Save, Download, FileText, CheckCircle2, X, AlertTriangle,
  Pencil, RotateCw, ChevronLeft, ChevronRight
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { saveFileToStorage } from '../../utils/savedFiles';

const getExtensionForLanguage = (lang = '') => {
  const map = {
    javascript: 'js',
    js: 'js',
    jsx: 'jsx',
    typescript: 'ts',
    ts: 'ts',
    tsx: 'tsx',
    python: 'py',
    py: 'py',
    html: 'html',
    css: 'css',
    json: 'json',
    sql: 'sql',
    bash: 'sh',
    shell: 'sh',
    markdown: 'md',
    md: 'md',
    cpp: 'cpp',
    c: 'c',
    java: 'java',
    go: 'go',
    rust: 'rs',
    php: 'php'
  };
  return map[lang.toLowerCase()] || 'txt';
};

// Custom Code Block Component with Copy, Save to Files, and Download
const CodeBlock = ({ language, children }) => {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const codeString = String(children).replace(/\n$/, '');
  const cleanLang = (language || 'text').toLowerCase();
  const ext = getExtensionForLanguage(cleanLang);

  const handleCopy = () => {
    navigator.clipboard?.writeText(codeString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveToFiles = () => {
    const fileName = `code_${Date.now().toString().slice(-4)}.${ext}`;
    saveFileToStorage({
      name: fileName,
      content: codeString,
      type: 'text/plain'
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleDownload = () => {
    const fileName = `code_export.${ext}`;
    const blob = new Blob([codeString], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative group/code rounded-xl overflow-hidden border border-navy-800 bg-[#0A0D14] my-3 sm:my-4 shadow-md font-sans">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-[#0E1524] border-b border-navy-800 text-xs text-gray-400">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider px-1.5 sm:px-2 py-0.5 rounded bg-navy-900 border border-navy-700/80 text-gray-200 font-semibold">
            {language || 'text'}
          </span>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button 
            type="button"
            onClick={handleSaveToFiles}
            className="flex items-center gap-1 px-1.5 sm:px-2 py-1 rounded text-gray-300 hover:text-white hover:bg-navy-800/80 transition-colors"
            title="Save to your Saved Files in Settings"
          >
            {saved ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline text-[11px]">{saved ? 'Saved!' : 'Save'}</span>
          </button>

          <button 
            type="button"
            onClick={handleDownload}
            className="p-1 rounded text-gray-400 hover:text-white hover:bg-navy-800/80 transition-colors"
            title="Download file"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-3.5 bg-navy-800" />

          <button 
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 px-1.5 sm:px-2 py-1 rounded text-gray-300 hover:text-white hover:bg-navy-800/80 transition-colors"
            title="Copy code to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline text-[11px]">{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
      </div>
      
      {/* Syntax Highlighted Code Area */}
      <div className="text-[13.5px] leading-relaxed overflow-x-auto">
        <SyntaxHighlighter
          language={language || 'text'}
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            padding: '1rem',
            background: 'transparent',
            fontSize: '13.5px',
          }}
          wrapLongLines={true}
        >
          {codeString}
        </SyntaxHighlighter>
      </div>
    </div>
  );
};

// Email Card Component for Email-specific tasks
const EmailCard = ({ emailData }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [savedEmail, setSavedEmail] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(emailData.fullEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleSaveEmail = () => {
    const fileName = `${emailData.subject ? emailData.subject.slice(0, 25).replace(/[^a-z0-9]/gi, '_') : 'email_draft'}.txt`;
    saveFileToStorage({
      name: fileName,
      content: emailData.fullEmail,
      type: 'text/plain'
    });
    setSavedEmail(true);
    setTimeout(() => setSavedEmail(false), 2500);
  };

  return (
    <div className="rounded-xl border border-navy-700/80 bg-[#0E1524] shadow-md my-3 sm:my-4 overflow-hidden font-sans">
      {/* Email Header */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2 sm:py-2.5 bg-navy-900/90 border-b border-navy-800">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="p-1 rounded bg-navy-800 text-gray-200">
            <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <span className="text-[11px] sm:text-xs font-semibold text-white uppercase tracking-wider">Email Draft</span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button 
            type="button"
            onClick={handleSaveEmail}
            className="flex items-center gap-1 px-2 py-1 text-xs rounded bg-navy-800/80 hover:bg-navy-700 text-gray-200 hover:text-white transition-colors"
            title="Save draft to Saved Files"
          >
            {savedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{savedEmail ? 'Saved' : 'Save draft'}</span>
          </button>

          <button 
            type="button"
            onClick={handleCopyEmail}
            className="flex items-center gap-1 px-2 py-1 text-xs rounded bg-navy-800/80 hover:bg-navy-700 text-gray-200 hover:text-white transition-colors"
            title="Copy entire email draft"
          >
            {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copiedEmail ? 'Copied' : 'Copy email'}</span>
          </button>
        </div>
      </div>

      {/* Email Metadata */}
      <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-[#0A0D14]/80 border-b border-navy-800/80 space-y-1 sm:space-y-1.5 text-xs text-gray-300">
        {emailData.to && (
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-400 w-14 sm:w-16 flex-shrink-0">To:</span>
            <span className="text-white truncate">{emailData.to}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-400 w-14 sm:w-16 flex-shrink-0">Subject:</span>
          <span className="text-white font-medium break-words">{emailData.subject}</span>
        </div>
      </div>

      {/* Email Body */}
      <div className="p-3.5 sm:p-5 text-gray-200 text-[13.5px] sm:text-[14.5px] leading-relaxed whitespace-pre-wrap font-sans bg-[#0E1524]/60">
        {emailData.body}
      </div>
    </div>
  );
};

const parseEmailContent = (text) => {
  if (!text || typeof text !== 'string') return null;
  
  // Must match Subject: or **Subject:** pattern
  const subjectMatch = text.match(/(?:^|\n)\s*(?:\*{0,2}Subject\*{0,2}\s*:\s*)([^\n]+)/i);
  if (!subjectMatch) return null;

  const toMatch = text.match(/(?:^|\n)\s*(?:\*{0,2}To\*{0,2}\s*:\s*)([^\n]+)/i);
  const startIndex = toMatch ? toMatch.index : subjectMatch.index;
  const beforeText = text.substring(0, startIndex).trim();
  const emailBlock = text.substring(startIndex).trim();

  let body = emailBlock
    .replace(/(?:^|\n)\s*(?:\*{0,2}To\*{0,2}\s*:\s*)[^\n]+/i, '')
    .replace(/(?:^|\n)\s*(?:\*{0,2}Subject\*{0,2}\s*:\s*)[^\n]+/i, '')
    .trim();

  const to = toMatch ? toMatch[1].trim().replace(/^\*+|\*+$/g, '') : '';
  const subject = subjectMatch[1].trim().replace(/^\*+|\*+$/g, '');

  return {
    beforeText,
    to,
    subject,
    body,
    fullEmail: (to ? `To: ${to}\n` : '') + `Subject: ${subject}\n\n${body}`
  };
};

const Message = ({ 
  message, 
  isUser, 
  index, 
  onEditPrompt, 
  onRegenerateResponse, 
  onSetAiVersion,
  onFeedback,
  onReport,
  isLoading 
}) => {
  const isUserMsg = isUser ?? (message?.sender === 'user' || message?.isUser);
  const rawTextContent = message?.text || message?.content || '';

  const versions = Array.isArray(message?.versions) && message.versions.length > 0
    ? message.versions
    : [{ text: rawTextContent }];
  const activeVersion = Number.isInteger(message?.activeVersion)
    ? message.activeVersion
    : versions.length - 1;
  const currentVersionIndex = Math.min(Math.max(0, activeVersion), versions.length - 1);
  const totalVersions = versions.length;

  const currentText = !isUserMsg && versions[currentVersionIndex]?.text
    ? versions[currentVersionIndex].text
    : rawTextContent;
  
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(rawTextContent);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reported, setReported] = useState(() => Boolean(message?.reported));
  const [reportReason, setReportReason] = useState('inaccurate');
  const [reportComment, setReportComment] = useState('');

  useEffect(() => {
    if (!isEditing) {
      setEditText(rawTextContent);
    }
  }, [rawTextContent, isEditing]);

  useEffect(() => {
    if (message?.reported) {
      setReported(true);
    }
  }, [message?.reported]);

  const emailData = !isUserMsg ? parseEmailContent(currentText) : null;

  const handleCopyMessage = () => {
    navigator.clipboard?.writeText(currentText);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2000);
  };

  const handleSaveEdit = () => {
    if (editText.trim() && !isLoading) {
      onEditPrompt?.(editText.trim(), index);
      setIsEditing(false);
    }
  };

  const handleSendReport = (e) => {
    if (e) e.preventDefault();
    try {
      const existingReports = JSON.parse(localStorage.getItem('lexachat-reports') || '[]');
      existingReports.push({
        id: Date.now(),
        reason: reportReason,
        comment: reportComment,
        messageSnippet: currentText.slice(0, 150),
        date: new Date().toISOString()
      });
      localStorage.setItem('lexachat-reports', JSON.stringify(existingReports));
    } catch {
      // fallback safe ignore
    }
    setReported(true);
    setShowReportModal(false);
    onReport?.(index, { reason: reportReason, comment: reportComment });
  };

  const markdownComponents = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const codeString = String(children).replace(/\n$/, '');
      const isMultiLine = codeString.includes('\n');
      
      if (!inline && (match || isMultiLine)) {
        return (
          <CodeBlock 
            language={match ? match[1] : ''} 
            children={codeString} 
          />
        );
      }
      return (
        <code className="bg-navy-900/80 text-gray-200 px-1.5 py-0.5 rounded text-[13px] font-mono border border-navy-700/60" {...props}>
          {children}
        </code>
      );
    },
    h1: ({ children }) => (
      <h1 className="text-xl sm:text-2xl font-bold text-white mt-5 mb-3 pb-1 border-b border-navy-800">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-lg sm:text-xl font-bold text-white mt-4 mb-2 pb-0.5 border-b border-navy-800/60">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-base sm:text-lg font-semibold text-gray-100 mt-3.5 mb-1.5">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-sm sm:text-base font-semibold text-gray-200 mt-2.5 mb-1">
        {children}
      </h4>
    ),
    p: ({ children }) => (
      <p className="text-[15px] leading-relaxed text-[#E5E5E5] my-2">
        {children}
      </p>
    ),
    ul: ({ children }) => (
      <ul className="list-disc pl-5 my-2.5 space-y-1 text-[#E5E5E5] text-[15px]">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal pl-5 my-2.5 space-y-1 text-[#E5E5E5] text-[15px]">
        {children}
      </ol>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-navy-500 bg-navy-900/40 px-4 py-2.5 my-3 rounded-r-lg text-gray-300 italic text-[14px]">
        {children}
      </blockquote>
    ),
    table: ({ children }) => (
      <div className="overflow-x-auto my-4 rounded-xl border border-navy-800 bg-[#0A0D14] shadow-sm">
        <table className="w-full text-left text-sm divide-y divide-navy-800">
          {children}
        </table>
      </div>
    ),
    th: ({ children }) => (
      <th className="px-4 py-2.5 font-semibold text-white bg-navy-800/80 text-xs uppercase tracking-wider">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="px-4 py-2.5 text-gray-300 border-t border-navy-800/50 text-[13.5px]">
        {children}
      </td>
    ),
    hr: () => <hr className="my-4 border-navy-800" />
  };

  return (
    <div className={`flex mb-6 sm:mb-8 group ${isUserMsg ? 'justify-end' : 'justify-start'}`}>
      
      {!isUserMsg && (
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#1A1A1A] border border-white/10 flex items-center justify-center flex-shrink-0 mr-2.5 sm:mr-4 mt-0.5 sm:mt-1 shadow-sm">
          <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-[#E5E5E5]" />
        </div>
      )}

      <div className={`max-w-[92%] sm:max-w-[85%] min-w-0 break-words ${isUserMsg ? 'items-end' : 'items-start'}`}>
        
        {isUserMsg ? (
          isEditing ? (
            <div className="w-full min-w-[260px] sm:min-w-[420px] max-w-2xl bg-[#222222] border border-white/15 rounded-2xl p-3 shadow-lg my-1 font-sans">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSaveEdit();
                  } else if (e.key === 'Escape') {
                    setIsEditing(false);
                    setEditText(rawTextContent);
                  }
                }}
                rows={Math.min(8, Math.max(2, editText.split('\n').length))}
                className="w-full bg-[#161616] border border-white/10 rounded-xl p-2.5 text-[14px] sm:text-[15px] text-[#E5E5E5] placeholder-gray-500 focus:outline-none focus:border-white/30 resize-none leading-relaxed"
                placeholder="Edit your prompt..."
                autoFocus
              />
              <div className="flex items-center justify-end gap-2 mt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setEditText(rawTextContent);
                  }}
                  className="px-3 py-1.5 text-xs text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={!editText.trim() || isLoading}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-white text-black hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Save & Submit
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-end group/user">
              <div className="px-3.5 py-2 sm:px-5 sm:py-3 bg-[#2A2A2A] text-[#E5E5E5] rounded-2xl rounded-tr-sm text-[14px] sm:text-[15px] leading-relaxed shadow-sm border border-white/5 break-words">
                <p className="whitespace-pre-wrap">{rawTextContent}</p>
              </div>
              <div className="flex items-center gap-1.5 mt-1 opacity-70 sm:opacity-0 group-hover/user:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(true);
                    setEditText(rawTextContent);
                  }}
                  className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition-colors"
                  title="Edit prompt"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline text-[11px]">Edit</span>
                </button>
              </div>
            </div>
          )
        ) : (
          <div className="text-[14px] sm:text-[15px] leading-relaxed text-[#E5E5E5] min-w-0 break-words">
            
            {/* If email format is detected, render introductory text + Email Card */}
            {emailData ? (
              <div>
                {emailData.beforeText && (
                  <div className="prose prose-invert prose-neutral max-w-none mb-3">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                      {emailData.beforeText}
                    </ReactMarkdown>
                  </div>
                )}
                <EmailCard emailData={emailData} />
              </div>
            ) : (
              <div className="prose prose-invert prose-neutral max-w-none prose-p:leading-relaxed prose-a:text-blue-400 prose-code:text-[#E5E5E5]">
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                  {currentText}
                </ReactMarkdown>
              </div>
            )}

            {/* Bottom Actions Bar */}
            <div className="flex items-center gap-1.5 mt-2.5 transition-opacity flex-wrap">
              {/* Backward / Forward version comparison (only shown if multiple versions exist) */}
              {totalVersions > 1 && (
                <div className="flex items-center gap-0.5 text-xs text-gray-400 bg-white/5 px-1 py-0.5 rounded-md border border-white/10 mr-1 select-none">
                  <button
                    type="button"
                    onClick={() => onSetAiVersion && onSetAiVersion(index, currentVersionIndex - 1)}
                    disabled={currentVersionIndex <= 0}
                    className="p-1 text-gray-400 hover:text-white disabled:opacity-25 disabled:hover:text-gray-400 disabled:cursor-not-allowed transition-colors rounded"
                    title="Previous response"
                    aria-label="Previous response"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[11px] font-mono px-1">
                    {currentVersionIndex + 1}/{totalVersions}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSetAiVersion && onSetAiVersion(index, currentVersionIndex + 1)}
                    disabled={currentVersionIndex >= totalVersions - 1}
                    className="p-1 text-gray-400 hover:text-white disabled:opacity-25 disabled:hover:text-gray-400 disabled:cursor-not-allowed transition-colors rounded"
                    title="Next response"
                    aria-label="Next response"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Retry / Regenerate button */}
              <button
                type="button"
                onClick={() => onRegenerateResponse && onRegenerateResponse(index)}
                disabled={isLoading}
                className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                title="Retry response"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline text-[11px]">Retry</span>
              </button>

              <button 
                onClick={handleCopyMessage}
                className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition-colors" 
                title="Copy entire response"
              >
                {copiedMessage ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline text-[11px]">{copiedMessage ? 'Copied' : 'Copy'}</span>
              </button>

              {/* Helpful (Like) */}
              <button 
                type="button"
                onClick={() => onFeedback && onFeedback(index, 'like')}
                className={`p-1.5 rounded-md transition-all ${
                  message?.feedback === 'like'
                    ? 'text-emerald-400 bg-emerald-500/15 ring-1 ring-emerald-500/30'
                    : 'text-gray-500 hover:text-white hover:bg-white/5'
                }`}
                title={message?.feedback === 'like' ? 'Helpful (liked)' : 'Helpful'}
              >
                <ThumbsUp className={`w-3.5 h-3.5 ${message?.feedback === 'like' ? 'fill-emerald-400' : ''}`} />
              </button>

              {/* Not helpful (Dislike) */}
              <button 
                type="button"
                onClick={() => onFeedback && onFeedback(index, 'dislike')}
                className={`p-1.5 rounded-md transition-all ${
                  message?.feedback === 'dislike'
                    ? 'text-rose-400 bg-rose-500/15 ring-1 ring-rose-500/30'
                    : 'text-gray-500 hover:text-white hover:bg-white/5'
                }`}
                title={message?.feedback === 'dislike' ? 'Not helpful (disliked)' : 'Not helpful'}
              >
                <ThumbsDown className={`w-3.5 h-3.5 ${message?.feedback === 'dislike' ? 'fill-rose-400' : ''}`} />
              </button>

              <div className="w-px h-3 bg-white/10 mx-1" />

              {/* Report Response Button */}
              <button 
                type="button"
                onClick={() => setShowReportModal(true)}
                disabled={reported || Boolean(message?.reported)}
                className={`flex items-center gap-1 px-2 py-1 text-xs rounded-md transition-colors ${
                  reported || Boolean(message?.reported)
                    ? 'text-emerald-400 bg-emerald-500/10 cursor-default' 
                    : 'text-gray-400 hover:text-red-400 hover:bg-white/5'
                }`}
                title={reported || Boolean(message?.reported) ? 'Reported' : 'Report this response'}
              >
                {reported || Boolean(message?.reported) ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Flag className="w-3.5 h-3.5" />}
                <span className="text-[11px]">{reported || Boolean(message?.reported) ? 'Reported' : 'Report'}</span>
              </button>
            </div>

            {/* Report Modal */}
            {showReportModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in font-sans">
                <div className="w-full max-w-md bg-[#0F1524] border border-navy-700 rounded-xl p-5 shadow-2xl text-left">
                  <div className="flex items-center justify-between pb-3 border-b border-navy-800">
                    <div className="flex items-center gap-2 text-white font-semibold text-sm">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      Report Response
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setShowReportModal(false)}
                      className="text-gray-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSendReport} className="mt-4 space-y-3">
                    <p className="text-xs text-gray-300">
                      Help us improve LexaChat. What is the issue with this response?
                    </p>

                    <div className="space-y-2 text-xs text-gray-200">
                      {[
                        { id: 'inaccurate', label: 'Inaccurate or contains factual errors' },
                        { id: 'code_issue', label: 'Code is buggy or does not run' },
                        { id: 'formatting', label: 'Formatting or prompt instructions ignored' },
                        { id: 'harmful', label: 'Harmful, inappropriate, or sensitive content' },
                        { id: 'other', label: 'Other issue' },
                      ].map((item) => (
                        <label key={item.id} className="flex items-center gap-2 p-2 rounded hover:bg-navy-800/60 cursor-pointer">
                          <input 
                            type="radio" 
                            name="reportReason" 
                            value={item.id} 
                            checked={reportReason === item.id} 
                            onChange={(e) => setReportReason(e.target.value)}
                            className="accent-navy-500" 
                          />
                          <span>{item.label}</span>
                        </label>
                      ))}
                    </div>

                    <div className="pt-2">
                      <textarea
                        value={reportComment}
                        onChange={(e) => setReportComment(e.target.value)}
                        placeholder="Additional details (optional)..."
                        rows={2}
                        className="w-full p-2.5 bg-[#0A0D14] border border-navy-800 rounded-lg text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-navy-600 resize-none"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowReportModal(false)}
                        className="px-3 py-1.5 text-xs text-gray-400 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30 transition-all"
                      >
                        Submit Report
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
};

export default Message;
