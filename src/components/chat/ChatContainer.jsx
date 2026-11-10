import React, { useEffect, useRef, useState } from 'react';
import Message from './Message';
import AnimatedLogo from './AnimatedLogo';
import ChatInputBar from './InputArea';
import { Code2, BookOpen, FileUp } from 'lucide-react';

const ChatContainer = ({ 
  messages, 
  isLoading, 
  onSendMessage,
  onEditPrompt,
  onRegenerateResponse,
  onSetAiVersion,
  onFeedback,
  onReport
}) => {
  const messagesEndRef = useRef(null);
  const lastAiMessageRef = useRef(null);
  const prevLoadingRef = useRef(isLoading);
  const [input, setInput] = useState('');

  const quickActions = [
    {
      title: 'Code & Debug',
      description: 'Write, understand and fix code.',
      icon: Code2,
      action: 'prompt',
      prompt: 'Write, understand and fix code: ',
    },
    {
      title: 'Learn & Explore',
      description: 'Understand complex topics.',
      icon: BookOpen,
      action: 'prompt',
      prompt: 'Understand complex topics: ',
    },
    {
      title: 'Work with Files',
      description: 'Upload and analyze documents.',
      icon: FileUp,
      action: 'files',
      prompt: 'Upload and analyze documents: ',
    },
  ];

  const handleQuickAction = (action) => {
    if (action.action === 'files') {
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.click();
      if (!input) setInput(action.prompt);
    } else {
      setInput(action.prompt);
      const textarea = document.querySelector('textarea');
      if (textarea) textarea.focus();
    }
  };

  // Auto-scroll logic: scroll to top of AI response so user reads from the beginning
  useEffect(() => {
    const wasLoading = prevLoadingRef.current;
    prevLoadingRef.current = isLoading;

    if (messages.length === 0) return;

    const lastMessage = messages[messages.length - 1];

    // If AI just finished generating response, scroll to the top of that AI response
    if (wasLoading && !isLoading && lastMessage?.sender !== 'user') {
      if (lastAiMessageRef.current) {
        lastAiMessageRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }

    // While user is waiting for response or just sent a message, keep bottom in view
    if (isLoading || lastMessage?.sender === 'user') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Support example prompt broadcast events
  useEffect(() => {
    const handleExamplePrompt = (e) => {
      const text = e.detail?.prompt;
      if (!text) return;
      setInput(text);
      setTimeout(() => {
        if (onSendMessage) {
          onSendMessage(text);
          setInput('');
        }
      }, 100);
    };
    window.addEventListener('examplePrompt', handleExamplePrompt);
    return () => window.removeEventListener('examplePrompt', handleExamplePrompt);
  }, [onSendMessage]);

  const handleSubmit = (e, attachments = []) => {
    if (e) e.preventDefault();
    if ((input.trim() || (attachments && attachments.length > 0)) && !isLoading) {
      onSendMessage(input, attachments);
      setInput('');
    }
  };

  const handleKeyDown = (e, attachments = []) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e, attachments);
    }
  };

  // --- Empty State View ---
  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col bg-warm-matrix relative overflow-y-auto font-sans">
        <div className="min-h-full flex flex-col items-center justify-center px-3 sm:px-4 py-4 sm:py-6 w-full my-auto">
          <div className="w-full max-w-3xl text-center flex flex-col items-center mt-0 sm:-mt-12">
            <AnimatedLogo />
            <p className="text-gray-400 font-medium mb-4 sm:mb-6 text-xs sm:text-base px-2">
              Your intelligent workspace for coding, learning and problem-solving
            </p>
            <div className="w-full max-w-2xl">
              <ChatInputBar
                input={input}
                setInput={setInput}
                handleSubmit={handleSubmit}
                handleKeyDown={handleKeyDown}
                isLoading={isLoading}
                isCentered={true}
              />
            </div>

            {/* Quick Action Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 w-full max-w-2xl mt-3 sm:mt-5 text-left">
              {quickActions.map((action, idx) => {
                const Icon = action.icon;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuickAction(action)}
                    className="group flex flex-col items-start p-2.5 sm:p-3.5 rounded-xl border border-navy-800/80 hover:border-navy-600 bg-navy-900/40 hover:bg-navy-800/60 backdrop-blur-sm transition-all duration-200 text-left shadow-sm hover:shadow-md cursor-pointer"
                  >
                    <div className="flex items-center gap-2 mb-1 sm:mb-1.5">
                      <div className="p-1 sm:p-1.5 rounded-lg bg-navy-800/70 border border-navy-700/70 group-hover:bg-navy-700/80 transition-colors">
                        <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-300 group-hover:text-white transition-colors" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-white group-hover:text-gray-100 transition-colors">
                        {action.title}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed">
                      {action.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="text-center mt-2.5 sm:mt-4 px-2">
              <p className="text-[10px] sm:text-[11px] text-gray-500">AI-generated responses may contain inaccuracies. Please verify important information.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Chat Active View ---
  return (
    <div className="flex-1 flex flex-col bg-warm-matrix relative overflow-hidden">

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto w-full px-2.5 sm:px-4 pb-2 sm:pb-4">
        <div className="max-w-3xl mx-auto pt-3 sm:pt-6">
          {messages.map((msg, index) => {
            const isLatestAi = msg.sender !== 'user' && index === messages.length - 1;
            return (
              <div key={msg.id || index} ref={isLatestAi ? lastAiMessageRef : null}>
                <Message 
                  index={index}
                  message={msg} 
                  isUser={msg.sender === 'user'} 
                  onEditPrompt={onEditPrompt}
                  onRegenerateResponse={onRegenerateResponse}
                  onSetAiVersion={onSetAiVersion}
                  onFeedback={onFeedback}
                  onReport={onReport}
                  isLoading={isLoading}
                />
              </div>
            );
          })}

          {isLoading && (
            <div className="flex mb-6">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#1A1A1A] border border-white/10 flex items-center justify-center flex-shrink-0 mr-3 sm:mr-4">
                <span className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              </div>
              <div className="px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-[#E5E5E5] rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-[#E5E5E5] rounded-full animate-bounce delay-75" />
                <div className="w-1.5 h-1.5 bg-[#E5E5E5] rounded-full animate-bounce delay-150" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      {/* Bottom Anchored Input Bar */}
      <div className="w-full px-2.5 sm:px-4 pb-3 sm:pb-4 pt-1.5 sm:pt-2 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/95 to-transparent flex-shrink-0 pb-safe">
        <div className="max-w-3xl mx-auto">
          <ChatInputBar
            input={input}
            setInput={setInput}
            handleSubmit={handleSubmit}
            handleKeyDown={handleKeyDown}
            isLoading={isLoading}
            isCentered={false}
          />
          <div className="text-center mt-1.5 sm:mt-2 px-2">
            <p className="text-[10px] sm:text-[11px] text-gray-500">AI-generated responses may contain inaccuracies. Please verify important information.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatContainer;
