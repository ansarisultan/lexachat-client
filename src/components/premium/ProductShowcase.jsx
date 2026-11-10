import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Paperclip, Send, Settings, User } from 'lucide-react';

const ProductShowcase = () => {
  // Animation states
  const [userMessageVisible, setUserMessageVisible] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [aiMessageVisible, setAiMessageVisible] = useState(false);
  const [aiText, setAiText] = useState('');
  const [cycleKey, setCycleKey] = useState(0); // Used to reset the animation

  const userPrompt = "How do I prevent unnecessary re-renders in a large list?";
  const aiFullResponse = "To prevent unnecessary re-renders in large lists, you should use virtualization with a library like react-window. This ensures only visible items are rendered in the DOM, drastically improving performance.";

  useEffect(() => {
    let timeout;

    // Reset states on new cycle
    setUserMessageVisible(false);
    setIsThinking(false);
    setAiMessageVisible(false);
    setAiText('');

    // 1. Show User Message after 1 second
    timeout = setTimeout(() => {
      setUserMessageVisible(true);
    }, 1000);

    // 2. Show Thinking State after 2.5 seconds
    timeout = setTimeout(() => {
      setIsThinking(true);
    }, 2500);

    // 3. Show AI Message after 4.5 seconds
    timeout = setTimeout(() => {
      setIsThinking(false);
      setAiMessageVisible(true);
    }, 4500);

    // 4. Typewriter effect for AI message
    if (aiMessageVisible) {
      let currentIndex = 0;
      const typingInterval = setInterval(() => {
        if (currentIndex <= aiFullResponse.length) {
          setAiText(aiFullResponse.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
          // 5. Wait 4 seconds after typing finishes, then restart cycle
          timeout = setTimeout(() => {
            setCycleKey((prev) => prev + 1);
          }, 4000);
        }
      }, 25); // Speed of typing

      return () => clearInterval(typingInterval);
    }

    return () => clearTimeout(timeout);
  }, [cycleKey, aiMessageVisible]);

  return (
    <div className="relative mx-auto max-w-5xl mt-16 animate-fade-in" style={{ animationDelay: '500ms' }}>
      {/* Decorative background gradient */}
      <div className="absolute -inset-1 bg-gradient-to-b from-border to-transparent rounded-2xl blur-sm opacity-50"></div>
      
      <div className="relative bg-white rounded-2xl border border-border shadow-float overflow-hidden flex flex-col">
        
        {/* Fake Browser Header */}
        <div className="h-10 border-b border-border bg-ivory-50 flex items-center px-4 gap-2">
          <div className="w-3 h-3 rounded-full bg-navy-300"></div>
          <div className="w-3 h-3 rounded-full bg-navy-300"></div>
          <div className="w-3 h-3 rounded-full bg-navy-300"></div>
          <div className="mx-auto flex items-center gap-2 bg-white px-4 py-1 rounded-md border border-border shadow-sm">
            <span className="text-xs font-medium text-navy-500">lexachat.online</span>
          </div>
        </div>
        
        {/* Actual App UI */}
        <div className="aspect-[4/3] sm:aspect-[16/10] md:aspect-[2/1] bg-white flex overflow-hidden">
          
          {/* Sidebar */}
          <div className="w-64 border-r border-border bg-ivory-50 flex-col hidden md:flex">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <span className="text-sm font-semibold text-navy-900">History</span>
              <span className="text-xs bg-white border border-border px-2 py-1 rounded text-navy-500">New Chat</span>
            </div>
            <div className="p-3 space-y-1 flex-1 overflow-y-auto">
              {/* Active Chat */}
              <div className="bg-white border border-border rounded-lg p-3 shadow-sm cursor-pointer relative overflow-hidden">
                {userMessageVisible && (
                  <motion.div 
                    initial={{ width: 0 }} 
                    animate={{ width: '100%' }} 
                    className="absolute left-0 top-0 bottom-0 border-l-2 border-cobalt-600"
                  />
                )}
                <p className="text-sm font-medium text-navy-900 truncate">React Performance Optimization</p>
                <p className="text-xs text-navy-500 mt-1 truncate">Let's talk about virtualization...</p>
              </div>
              {/* Inactive Chats */}
              <div className="p-3 rounded-lg hover:bg-ivory-200 cursor-pointer">
                <p className="text-sm font-medium text-navy-700 truncate">MERN Stack Architecture</p>
                <p className="text-xs text-navy-500 mt-1 truncate">How to structure the models...</p>
              </div>
              <div className="p-3 rounded-lg hover:bg-ivory-200 cursor-pointer">
                <p className="text-sm font-medium text-navy-700 truncate">SSO Implementation</p>
                <p className="text-xs text-navy-500 mt-1 truncate">Using JWT and bcrypt...</p>
              </div>
            </div>
            <div className="p-4 border-t border-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-navy-900 flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  {/* Changed to Session Mode */}
                  <p className="text-sm font-medium text-navy-900">Session Mode</p>
                  <p className="text-xs text-navy-500">Synced</p>
                </div>
                <Settings className="w-4 h-4 text-navy-500" />
              </div>
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col bg-white">
            {/* Top Bar */}
            <div className="h-14 border-b border-border flex items-center px-4 justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-navy-900">LexaChat</span>
                <span className="px-2 py-0.5 bg-green-50 text-green-700 text-xs rounded border border-green-200">Online</span>
              </div>
              {/* Removed Groq Dropdown */}
            </div>

            {/* Messages */}
            <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-[#FCFCFB] relative">
              
              {/* Initial AI Greeting */}
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-lg bg-navy-900 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-navy-900">LexaChat</p>
                  <p className="text-sm text-navy-700 leading-relaxed">
                    Hello! I'm ready to help you optimize your React app. Where would you like to start?
                  </p>
                </div>
              </div>

              {/* Animated User Message */}
              <AnimatePresence>
                {userMessageVisible && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-4 flex-row-reverse"
                  >
                    <div className="w-8 h-8 rounded-lg bg-ivory-200 border border-border flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5 text-navy-700" />
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-sm font-medium text-navy-900">You</p>
                      <div className="bg-ivory-100 border border-border rounded-xl rounded-tr-none px-4 py-2 inline-block text-left">
                        <p className="text-sm text-navy-700">{userPrompt}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Animated AI Thinking */}
              <AnimatePresence>
                {isThinking && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex gap-4"
                  >
                    <div className="w-8 h-8 rounded-lg bg-navy-900 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-white border border-border shadow-sm rounded-xl rounded-tl-none px-4 py-3">
                      <div className="flex gap-1">
                        <div className="w-1.5 h-1.5 bg-navy-500 rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-navy-500 rounded-full animate-bounce delay-75"></div>
                        <div className="w-1.5 h-1.5 bg-navy-500 rounded-full animate-bounce delay-150"></div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Animated AI Response (Typewriter) */}
              <AnimatePresence>
                {aiMessageVisible && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-4"
                  >
                    <div className="w-8 h-8 rounded-lg bg-navy-900 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-navy-900">LexaChat</p>
                      <p className="text-sm text-navy-700 leading-relaxed max-w-lg">
                        {aiText}
                        {/* Blinking Cursor */}
                        {aiText.length < aiFullResponse.length && (
                          <span className="inline-block w-1.5 h-4 ml-1 bg-cobalt-600 animate-pulse align-middle" />
                        )}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

            {/* Composer */}
            <div className="p-4 border-t border-border bg-white">
              <div className="flex items-center gap-2 bg-ivory-50 border border-border rounded-xl p-2 shadow-sm">
                <button className="p-2 text-navy-500 hover:text-navy-900 transition-colors">
                  <Paperclip className="w-5 h-5" />
                </button>
                <input 
                  type="text" 
                  placeholder="Message LexaChat..." 
                  className="flex-1 bg-transparent text-sm outline-none text-navy-900 placeholder:text-navy-500"
                  disabled
                />
                <button className="p-2 bg-navy-900 text-white rounded-lg">
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-center text-xs text-navy-500 mt-2">AI can make mistakes. Verify important information.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductShowcase;
