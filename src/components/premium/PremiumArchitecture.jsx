import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Cloud, Check, ShieldCheck, Database, LayoutTemplate, Server } from 'lucide-react';

const PremiumArchitecture = () => {
  const [activeMode, setActiveMode] = useState('local');

  const isLocal = activeMode === 'local';

  return (
    <section id="modes" className="py-24 bg-white border-t border-border relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ivory-100 border border-border shadow-sm mb-6">
            <Server className="w-4 h-4 text-cobalt-600" />
            <span className="text-xs font-medium text-navy-900 uppercase tracking-wide">YOUR EXPERIENCE</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-navy-900 tracking-tight mb-4">
            Choose how you use LexaChat.
          </h2>
          <p className="text-lg text-navy-500">
            Start chatting without an account using Local Mode, or sign in to save and synchronize your conversations with Session Mode.
          </p>
        </div>

        {/* Toggle Switch */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex bg-ivory-100 border border-border p-1.5 rounded-2xl shadow-sm relative z-10">
            <button
              onClick={() => setActiveMode('local')}
              className={`relative flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                isLocal ? 'text-navy-900' : 'text-navy-500 hover:text-navy-900'
              }`}
            >
              {isLocal && (
                <motion.div
                  layoutId="active-tab"
                  className="absolute inset-0 bg-white rounded-xl shadow-sm border border-border"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Lock className={`relative w-4 h-4 ${isLocal ? 'text-cobalt-600' : 'text-navy-400'}`} />
              <span className="relative">Local Mode</span>
            </button>

            <button
              onClick={() => setActiveMode('session')}
              className={`relative flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                !isLocal ? 'text-navy-900' : 'text-navy-500 hover:text-navy-900'
              }`}
            >
              {!isLocal && (
                <motion.div
                  layoutId="active-tab"
                  className="absolute inset-0 bg-white rounded-xl shadow-sm border border-border"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Cloud className={`relative w-4 h-4 ${!isLocal ? 'text-cobalt-600' : 'text-navy-400'}`} />
              <span className="relative">Session Mode</span>
            </button>
          </div>
        </div>

        {/* Main Panel */}
        <div className="max-w-5xl mx-auto bg-white border border-border rounded-3xl shadow-float overflow-hidden flex flex-col lg:flex-row min-h-[400px]">
          
          {/* Left Side: Text & Features */}
          <div className="p-8 md:p-12 lg:w-1/2 flex flex-col justify-center relative bg-white z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 shadow-sm border ${
                  isLocal ? 'bg-ivory-100 border-border text-navy-900' : 'bg-cobalt-50 border-cobalt-100 text-cobalt-600'
                }`}>
                   {isLocal ? <ShieldCheck className="w-6 h-6" /> : <Cloud className="w-6 h-6" />}
                </div>
                
                <h3 className="text-2xl font-bold text-navy-900 mb-4 tracking-tight">
                  {isLocal ? 'Private Local Conversations' : 'Cloud-Synchronized Conversations'}
                </h3>
                
                <p className="text-navy-500 mb-8 leading-relaxed text-[15px]">
                  {isLocal 
                    ? 'Your conversation history is stored locally in your browser using IndexedDB. No account or cloud synchronization is required. AI requests still use the configured AI service.'
                    : 'Sign in to store conversations in your account, access your chat history across devices, and keep your conversations synchronized.'}
                </p>

                <ul className="space-y-4">
                  {(isLocal ? [
                    'No account required',
                    'Chat history stays in browser storage',
                    'Export and import conversations'
                  ] : [
                    'Access conversations across devices',
                    'Secure cloud storage',
                    'Simple account sign-in'
                  ]).map((feature, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-navy-700 font-medium">
                      <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isLocal ? 'bg-navy-100 text-navy-900' : 'bg-cobalt-50 text-cobalt-600'
                      }`}>
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Side: Architecture Diagram */}
          <div className="lg:w-1/2 bg-ivory-50 border-t lg:border-t-0 lg:border-l border-border p-8 md:p-12 flex items-center justify-center relative overflow-hidden">
            
            {/* Subtle Grid Background for Diagram Area */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#E2E8F0_1px,transparent_1px),linear-gradient(to_bottom,#E2E8F0_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_60%,transparent_100%)] opacity-40"></div>

            <div className="relative w-full max-w-xs flex flex-col items-center">
              
              {/* Node 1: Browser */}
              <motion.div 
                key={`node1-${activeMode}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-48 bg-white border border-border rounded-xl p-4 shadow-sm relative z-10 text-center hover:border-navy-300 transition-colors cursor-default"
              >
                <LayoutTemplate className="w-6 h-6 mx-auto mb-2 text-navy-900" />
                <div className="text-sm font-semibold text-navy-900">Browser Client</div>
                <div className="text-[11px] font-medium text-navy-500 mt-1 uppercase tracking-wider">React + Vite</div>
              </motion.div>

              {/* Animated Connector Line */}
              <div className="h-16 w-px bg-border relative flex justify-center">
                <motion.div 
                  className={`absolute w-2 h-2 rounded-full ${isLocal ? 'bg-navy-900' : 'bg-cobalt-600'}`}
                  animate={{ top: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
              </div>

              {/* Node 2: Database */}
              <motion.div 
                key={`node2-${activeMode}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`w-48 bg-white border rounded-xl p-4 shadow-sm relative z-10 text-center transition-colors cursor-default ${
                  isLocal ? 'border-border hover:border-navy-300' : 'border-cobalt-200 hover:border-cobalt-400 shadow-cobalt-100'
                }`}
              >
                <Database className={`w-6 h-6 mx-auto mb-2 ${isLocal ? 'text-navy-500' : 'text-cobalt-600'}`} />
                <div className="text-sm font-semibold text-navy-900">
                  {isLocal ? 'IndexedDB' : 'Cloud Database'}
                </div>
                <div className="text-[11px] font-medium text-navy-500 mt-1 uppercase tracking-wider">
                  {isLocal ? 'Browser Storage' : 'Account Storage'}
                </div>
              </motion.div>
              
              {/* Decorative Status Badge */}
              <motion.div 
                key={`badge-${activeMode}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`absolute -bottom-8 px-3 py-1 rounded-full text-xs font-medium border ${
                  isLocal ? 'bg-white border-border text-navy-500' : 'bg-cobalt-50 border-cobalt-200 text-cobalt-700'
                }`}
              >
                {isLocal ? 'Local Storage Active' : 'Cloud Sync Active'}
              </motion.div>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PremiumArchitecture;
