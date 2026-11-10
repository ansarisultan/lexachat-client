import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, FileText, Lock, CheckCircle2 } from 'lucide-react';

const LegalModal = ({ isOpen, onClose, initialTab = 'privacy' }) => {
  const [activeTab, setActiveTab] = React.useState(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, initialTab]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm transition-opacity"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-2xl bg-white rounded-2xl md:rounded-3xl shadow-2xl border border-border overflow-hidden z-10 flex flex-col max-h-[88vh]"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-border bg-ivory-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-navy-900 text-white flex items-center justify-center shadow-sm">
                {activeTab === 'privacy' && <Shield className="w-5 h-5" />}
                {activeTab === 'terms' && <FileText className="w-5 h-5" />}
                {activeTab === 'security' && <Lock className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-lg font-bold text-navy-900">
                  {activeTab === 'privacy' && 'Privacy Policy'}
                  {activeTab === 'terms' && 'Terms of Service'}
                  {activeTab === 'security' && 'Security Overview'}
                </h3>
                <p className="text-xs text-navy-500">LexaChat Platform Guidelines & Policies</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-navy-400 hover:text-navy-900 hover:bg-white border border-transparent hover:border-border transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-border px-5 sm:px-6 bg-white gap-2 pt-3">
            {[
              { id: 'privacy', label: 'Privacy Policy', icon: Shield },
              { id: 'terms', label: 'Terms of Service', icon: FileText },
              { id: 'security', label: 'Security', icon: Lock }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-all ${
                  activeTab === id
                    ? 'border-navy-900 text-navy-900'
                    : 'border-transparent text-navy-400 hover:text-navy-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {/* Scrollable Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-sm text-navy-700 leading-relaxed">
            {activeTab === 'privacy' && (
              <div className="space-y-4">
                <div>
                  <h4 className="font-bold text-navy-900 mb-1">1. User-Centric Storage Architecture</h4>
                  <p className="text-navy-600 text-xs sm:text-sm">
                    LexaChat provides dual-storage flexibility. In <strong>Local Mode</strong>, your conversation history, prompt inputs, and settings are stored strictly in your browser using IndexedDB. No conversation transcripts are saved on our servers.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-navy-900 mb-1">2. Session Mode & Synchronization</h4>
                  <p className="text-navy-600 text-xs sm:text-sm">
                    When you choose to register and use <strong>Session Mode</strong>, your account profile and chat history are saved in a protected cloud database to enable cross-device synchronization. You can permanently delete any chat session at any time.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-navy-900 mb-1">3. AI Processing & Third Parties</h4>
                  <p className="text-navy-600 text-xs sm:text-sm">
                    Prompts are passed to configured AI model inference providers solely to generate answers in real time. We do not sell your personal data or conversation text to third parties, data brokers, or advertising networks.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-navy-900 mb-1">4. Data Ownership & Export</h4>
                  <p className="text-navy-600 text-xs sm:text-sm">
                    You retain complete ownership over the prompts and content you submit. LexaChat includes built-in one-click JSON export tools so you can download a full copy of your conversation history at any time.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'terms' && (
              <div className="space-y-4">
                <div>
                  <h4 className="font-bold text-navy-900 mb-1">1. Acceptance of Terms</h4>
                  <p className="text-navy-600 text-xs sm:text-sm">
                    By accessing or using LexaChat (including Local Mode and Session Mode), you agree to be bound by these Terms of Service. If you disagree with any portion, please discontinue using the service.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-navy-900 mb-1">2. Acceptable Use</h4>
                  <p className="text-navy-600 text-xs sm:text-sm">
                    You agree not to use LexaChat to generate harmful, illegal, abusive, or malicious content, or to attempt unauthorized access to platform infrastructure or other users' accounts.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-navy-900 mb-1">3. Nature of AI Responses</h4>
                  <p className="text-navy-600 text-xs sm:text-sm">
                    AI models generate answers based on probabilistic algorithms. While optimized for quality, LexaChat responses may occasionally contain inaccuracies or errors. Please verify critical factual, legal, or technical information independently.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-navy-900 mb-1">4. Service Availability & Modifications</h4>
                  <p className="text-navy-600 text-xs sm:text-sm">
                    We continuously improve LexaChat and reserve the right to enhance, modify, or deprecate features. The service is provided on an "as is" and "as available" basis.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-ivory-50 border border-border">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-semibold text-navy-900 text-xs sm:text-sm">End-to-End Transport Security</h5>
                    <p className="text-navy-500 text-xs mt-0.5">
                      All communication between client browsers and backend APIs is encrypted using modern TLS 1.3 / HTTPS protocols.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-ivory-50 border border-border">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-semibold text-navy-900 text-xs sm:text-sm">Password Hashing & Session Integrity</h5>
                    <p className="text-navy-500 text-xs mt-0.5">
                      Passwords are cryptographically salted and hashed using standard bcrypt algorithms. Sessions are verified via secure tokens with scoped expiration.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-ivory-50 border border-border">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-semibold text-navy-900 text-xs sm:text-sm">Local Storage Isolation</h5>
                    <p className="text-navy-500 text-xs mt-0.5">
                      In Local Mode, data is isolated inside your browser sandbox under the same-origin security policy and never transmitted to our database.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Action */}
          <div className="p-4 sm:p-5 border-t border-border bg-ivory-50 flex items-center justify-between">
            <span className="text-xs text-navy-400">Last updated: 2026</span>
            <button
              onClick={onClose}
              className="px-5 py-2 bg-navy-900 hover:bg-navy-800 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors shadow-sm"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default LegalModal;

