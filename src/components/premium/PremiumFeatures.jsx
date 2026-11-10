import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, Database, Server, Cpu, Users, Terminal, Layers } from 'lucide-react';
import DeveloperCard from './DeveloperCard';

const PremiumFeatures = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <section id="features" className="py-24 bg-features-warm border-t border-border overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="max-w-3xl mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-border shadow-sm mb-6">
            <Layers className="w-4 h-4 text-cobalt-600" />
            <span className="text-xs font-medium text-navy-900 uppercase tracking-wide">LEXACHAT FEATURES</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-navy-900 tracking-tight mb-4">
            Everything you need for smarter conversations.
          </h2>
          <p className="text-lg text-navy-500 leading-relaxed">
            From coding assistance to everyday questions, LexaChat helps you explore ideas, solve problems, and work with AI in one simple interface.
          </p>
        </div>

        {/* Feature Grid + Developer Card Layout */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          
          {/* Left Column (Span 2) - Main Features */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* 1. Context-Aware AI Conversations */}
            <motion.div variants={itemVariants} className="sm:col-span-2 bg-white rounded-3xl border border-border p-8 shadow-sm flex flex-col group hover:border-navy-300 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="w-10 h-10 bg-ivory-50 rounded-xl border border-border flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Server className="w-5 h-5 text-navy-900" />
                  </div>
                  <h3 className="text-xl font-bold text-navy-900 mb-2">Context-Aware AI Conversations</h3>
                  <p className="text-navy-500 text-sm max-w-md">
                    Natural dialogue with conversational context retention across your messages.
                  </p>
                </div>
              </div>
              <div className="mt-4 bg-ivory-50 rounded-xl border border-border p-4 font-mono text-xs text-navy-700 overflow-x-auto">
                <div className="flex gap-2 mb-2">
                  <span className="text-cobalt-600">app</span>.<span className="text-navy-900">use</span>(<span className="text-green-600">'/lexa'</span>, lexaRouter);
                </div>
                <div className="flex gap-2">
                  <span className="text-cobalt-600">app</span>.<span className="text-navy-900">use</span>(<span className="text-green-600">'/voice'</span>, voiceRouter);
                </div>
              </div>
            </motion.div>

            {/* 2. Local Conversation Storage */}
            <motion.div variants={itemVariants} className="bg-white rounded-3xl border border-border p-8 shadow-sm flex flex-col justify-between group hover:border-navy-300 transition-colors">
              <div>
                <div className="w-10 h-10 bg-ivory-50 rounded-xl border border-border flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Shield className="w-5 h-5 text-navy-900" />
                </div>
                <h3 className="text-lg font-bold text-navy-900 mb-2">Local Conversation Storage</h3>
                <p className="text-navy-500 text-sm">
                  Keep conversations private in your browser with zero account requirements.
                </p>
              </div>
              <div className="mt-6">
                <div className="w-full h-1.5 bg-ivory-200 rounded-full overflow-hidden">
                  <div className="w-full h-full bg-navy-900 rounded-full" />
                </div>
              </div>
            </motion.div>

            {/* 3. Fast AI Responses */}
            <motion.div variants={itemVariants} className="bg-white rounded-3xl border border-border p-8 shadow-sm group hover:border-navy-300 transition-colors">
              <div className="w-10 h-10 bg-ivory-50 rounded-xl border border-border flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Zap className="w-5 h-5 text-navy-900" />
              </div>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Fast AI Responses</h3>
              <p className="text-navy-500 text-sm">Optimized response streaming for low-latency, real-time conversations.</p>
            </motion.div>

            {/* 4. Cloud Conversation Sync */}
            <motion.div variants={itemVariants} className="bg-white rounded-3xl border border-border p-8 shadow-sm group hover:border-navy-300 transition-colors">
              <div className="w-10 h-10 bg-ivory-50 rounded-xl border border-border flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Database className="w-5 h-5 text-navy-900" />
              </div>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Cloud Conversation Sync</h3>
              <p className="text-navy-500 text-sm">Save conversations to your account and pick up where you left off on any device.</p>
            </motion.div>

            {/* 5. Flexible AI Models */}
            <motion.div variants={itemVariants} className="bg-white rounded-3xl border border-border p-8 shadow-sm group hover:border-navy-300 transition-colors">
              <div className="w-10 h-10 bg-ivory-50 rounded-xl border border-border flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Cpu className="w-5 h-5 text-navy-900" />
              </div>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Flexible AI Models</h3>
              <p className="text-navy-500 text-sm">Configure your preferred AI models and parameters to match your workflow.</p>
            </motion.div>

            {/* 6. Conversation Management */}
            <motion.div variants={itemVariants} className="bg-white rounded-3xl border border-border p-8 shadow-sm group hover:border-navy-300 transition-colors">
              <div className="w-10 h-10 bg-ivory-50 rounded-xl border border-border flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-5 h-5 text-navy-900" />
              </div>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Conversation Management</h3>
              <p className="text-navy-500 text-sm">Search, organize, export, and delete your chats with full user control.</p>
            </motion.div>

            {/* 7. Code & Markdown Support */}
            <motion.div variants={itemVariants} className="bg-white rounded-3xl border border-border p-8 shadow-sm group hover:border-navy-300 transition-colors">
              <div className="w-10 h-10 bg-ivory-50 rounded-xl border border-border flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Terminal className="w-5 h-5 text-navy-900" />
              </div>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Code & Markdown Support</h3>
              <p className="text-navy-500 text-sm">Rich formatting for code snippets, markdown syntax, and structured information.</p>
            </motion.div>

          </div>

          {/* Right Column (Span 1) - Developer Card */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <DeveloperCard />
          </div>

        </motion.div>
      </div>
    </section>
  );
};

export default PremiumFeatures;
