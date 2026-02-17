import { Bot, User, Copy, Check, Pencil, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useMemo, useState } from 'react';

const copyToClipboard = (text) => {
  try {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      return;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  } catch (error) {
    console.error('Copy failed', error);
  }
};

const stripCodeFence = (text = '') =>
  text
    .replace(/^```[a-zA-Z]*\n?/, '')
    .replace(/\n?```$/, '')
    .trim();

const stripMarkdownDecorators = (text = '') =>
  text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();

const parseEmailDraft = (rawText = '') => {
  const text = stripCodeFence(rawText);
  const lines = text.split('\n').map((line) => stripMarkdownDecorators(line.trimEnd()));

  let to = '';
  let cc = '';
  let subject = '';
  const bodyLines = [];

  for (const line of lines) {
    if (!to && /^to\s*:/i.test(line)) {
      to = line.replace(/^to\s*:/i, '').trim();
      continue;
    }
    if (!cc && /^cc\s*:/i.test(line)) {
      cc = line.replace(/^cc\s*:/i, '').trim();
      continue;
    }
    if (!subject && /^subject\s*:/i.test(line)) {
      subject = stripMarkdownDecorators(line.replace(/^subject\s*:/i, '').trim());
      continue;
    }
    bodyLines.push(line);
  }

  const compactBody = stripMarkdownDecorators(bodyLines.join('\n').trim());
  const paragraphs = compactBody
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (!subject && paragraphs.length > 0) {
    const first = paragraphs[0].replace(/^dear\s+.+/i, '').trim();
    if (first && first.length <= 100) {
      subject = first;
      paragraphs.shift();
    }
  }

  return {
    to: to || '[Recipient]',
    cc,
    subject: subject || 'Subject Needed',
    paragraphs: paragraphs.length > 0 ? paragraphs : [compactBody || 'Write your email content here.']
  };
};

const formatBotMessage = (text, formatHint) => {
  const safeText = typeof text === 'string' ? text : '';
  if (safeText.includes('```')) return safeText;

  if (formatHint === 'diagram') {
    return `\`\`\`mermaid\n${safeText}\n\`\`\``;
  }

  const looksLikeCode =
    safeText.includes('function ') ||
    safeText.includes('const ') ||
    safeText.includes('import ') ||
    safeText.includes('return (') ||
    safeText.includes('useState');

  if (looksLikeCode) {
    return `\`\`\`jsx\n${safeText}\n\`\`\``;
  }

  return safeText;
};

const Message = ({
  message,
  isUser,
  messageIndex,
  onEditPrompt,
  onRegenerateResponse,
  onSetAiVersion
}) => {
  const [copied, setCopied] = useState(false);
  const time = format(new Date(message.timestamp), 'HH:mm');

  const versions = Array.isArray(message.versions) && message.versions.length > 0
    ? message.versions
    : [{ text: message.text || '', timestamp: message.timestamp }];
  const activeVersion = Math.min(
    Math.max(0, Number.isFinite(message.activeVersion) ? message.activeVersion : versions.length - 1),
    versions.length - 1
  );

  const renderedText = useMemo(
    () => formatBotMessage(message.text, message.formatHint),
    [message.text, message.formatHint]
  );
  const shouldUseEmailCard = message.formatHint === 'email' || /^subject\s*:/im.test(message.text || '');
  const parsedEmail = shouldUseEmailCard ? parseEmailDraft(message.text || '') : null;

  const handleCopyMessage = () => {
    copyToClipboard(message.text || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  if (isUser) {
    return (
      <div className="flex w-full justify-end mb-4">
        <div className="max-w-[92%] sm:max-w-[72%] lg:max-w-[60%]">
          <div className="flex flex-wrap items-center justify-end mb-1 md:mb-2 gap-1.5 sm:gap-2">
            <span className="text-xs text-gray-500">{time}</span>
            <div className="flex items-center gap-1 bg-electric-cyan/10 px-2 py-1 rounded-full">
              <User className="w-3 h-3 text-electric-cyan" />
              <span className="text-xs text-electric-cyan">You</span>
            </div>
            <button
              type="button"
              onClick={() => onEditPrompt?.(messageIndex)}
              className="p-1.5 rounded-md border border-electric-cyan/30 bg-electric-cyan/10 text-electric-cyan hover:bg-electric-cyan/20 transition-colors"
              title="Edit prompt"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="bg-gradient-to-r from-electric-cyan/10 to-electric-cyan/5 rounded-lg md:rounded-xl rounded-tr-none p-2.5 md:p-3 border border-electric-cyan/20">
            <p className="text-gray-100 text-sm md:text-base whitespace-pre-wrap break-words">
              {message.text}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full mb-4 md:mb-6">
      <div className="w-full sm:max-w-[85%]">
        <div className="flex flex-wrap items-center mb-1 md:mb-2 gap-2">
          <div className="flex items-center gap-1 bg-neon-purple/10 px-2 py-1 rounded-full">
            <Bot className="w-3 h-3 text-neon-purple" />
            <span className="text-xs text-neon-purple">LexaChat</span>
          </div>
          <span className="text-xs text-gray-500">{time}</span>
        </div>

        <div className="relative bg-card-bg/90 backdrop-blur-sm rounded-xl rounded-tl-none px-4 pt-12 pb-4 border border-white/10 shadow-sm">
          <div className="absolute top-2.5 right-2.5 flex max-w-[calc(100%-1rem)] flex-wrap items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md border border-electric-cyan/35 bg-black/40 text-electric-cyan hover:bg-black/60 transition-colors"
              title="Copy response"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={() => onRegenerateResponse?.(messageIndex)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md border border-neon-purple/35 bg-black/40 text-neon-purple hover:bg-black/60 transition-colors"
              title="Generate new response"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>New response</span>
            </button>
          </div>

          {versions.length > 1 && (
            <div className="mb-3 flex items-center gap-2 text-xs text-gray-300">
              <button
                type="button"
                onClick={() => onSetAiVersion?.(messageIndex, activeVersion - 1)}
                disabled={activeVersion <= 0}
                className="p-1 rounded border border-white/20 disabled:opacity-40"
                title="Previous response"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 py-1 rounded bg-secondary-bg/80 border border-white/10">
                Response {activeVersion + 1}/{versions.length}
              </span>
              <button
                type="button"
                onClick={() => onSetAiVersion?.(messageIndex, activeVersion + 1)}
                disabled={activeVersion >= versions.length - 1}
                className="p-1 rounded border border-white/20 disabled:opacity-40"
                title="Next response"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="text-gray-200 text-[15px] md:text-[16px] leading-relaxed space-y-4 break-words">
            {shouldUseEmailCard ? (
              <div className="rounded-xl border border-electric-cyan/20 bg-[#0D162B]/90 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wide text-electric-cyan">Email Draft</span>
                  <button
                    type="button"
                    onClick={() =>
                      copyToClipboard(
                        `To: ${parsedEmail.to}\n${parsedEmail.cc ? `CC: ${parsedEmail.cc}\n` : ''}Subject: ${parsedEmail.subject}\n\n${parsedEmail.paragraphs.join('\n\n')}`
                      )
                    }
                    className="text-xs text-electric-cyan hover:text-white transition-colors"
                  >
                    Copy email
                  </button>
                </div>
                <div className="px-4 py-3 space-y-3">
                  <p className="text-sm text-gray-300"><span className="text-gray-400">To:</span> {parsedEmail.to}</p>
                  {parsedEmail.cc ? <p className="text-sm text-gray-300"><span className="text-gray-400">CC:</span> {parsedEmail.cc}</p> : null}
                  <p className="text-base font-semibold text-white"><span className="text-gray-400 font-normal">Subject:</span> {parsedEmail.subject}</p>
                  <hr className="border-white/10" />
                  {parsedEmail.paragraphs.map((paragraph, idx) => (
                    <p key={`${idx}-${paragraph.slice(0, 12)}`} className="leading-7 text-gray-200 whitespace-pre-wrap">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            ) : (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: ({ children }) => <h1 className="text-2xl font-bold mt-1 mb-4 text-electric-cyan">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-xl font-semibold mt-5 mb-3 text-electric-cyan">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-lg font-semibold mt-4 mb-2 text-electric-cyan/90">{children}</h3>,
                  ul: ({ children }) => <ul className="list-disc ml-6 space-y-2 mb-5 text-gray-200">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal ml-6 space-y-2 mb-5 text-gray-200">{children}</ol>,
                  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                  table: ({ children }) => (
                    <div className="overflow-x-auto my-5 rounded-lg border border-white/10">
                      <table className="w-full text-sm">{children}</table>
                    </div>
                  ),
                  th: ({ children }) => <th className="border border-white/10 px-3 py-2 bg-card-bg text-electric-cyan">{children}</th>,
                  td: ({ children }) => <td className="border border-white/10 px-3 py-2">{children}</td>,
                  img: ({ src, alt }) => (
                    <img
                      src={src}
                      alt={alt || 'Generated image'}
                      loading="lazy"
                      className="w-full max-w-xl rounded-xl border border-white/10 shadow-md my-3"
                    />
                  ),
                  p: ({ children }) => <p className="mb-4 leading-7 text-gray-200">{children}</p>,
                  blockquote: ({ children }) => (
                    <blockquote className="my-4 border-l-4 border-electric-cyan/50 pl-4 italic text-gray-300">{children}</blockquote>
                  ),
                  hr: () => <hr className="my-5 border-white/10" />,
                  strong: ({ children }) => <strong className="text-electric-cyan font-semibold">{children}</strong>,
                  code({ inline, className, children }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const language = (match?.[1] || '').toLowerCase();
                    const isDiagram = language === 'mermaid' || language === 'diagram';

                    if (!inline && match) {
                      return (
                        <div className="relative my-3 group rounded-lg border border-gray-700 w-full bg-[#0B1220]">
                          {isDiagram && (
                            <div className="absolute left-3 top-2 text-[10px] uppercase tracking-wide text-electric-cyan/90">
                              Diagram
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => copyToClipboard(String(children))}
                            className="absolute top-2 right-2 bg-black/50 border border-electric-cyan/40 text-electric-cyan text-xs px-2.5 py-1 rounded-md hover:bg-black/70 transition-colors"
                          >
                            Copy
                          </button>
                          <div className={`px-3 py-2 text-[0.82rem] md:text-[0.9rem] overflow-x-auto ${isDiagram ? 'pt-7' : ''}`}>
                            <SyntaxHighlighter
                              style={{
                                ...oneDark,
                                'pre[class*="language-"]': { background: 'transparent', margin: 0 },
                                'code[class*="language-"]': { background: 'transparent' }
                              }}
                              language={match[1]}
                              PreTag="div"
                              customStyle={{ background: 'transparent', padding: 0 }}
                            >
                              {String(children).replace(/\n$/, '')}
                            </SyntaxHighlighter>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <code className="bg-black/40 px-1 py-0.5 rounded text-sm text-electric-cyan">
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {renderedText}
              </ReactMarkdown>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Message;
