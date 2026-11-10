import React from 'react';
import { ShieldCheck, Zap, Cloud } from 'lucide-react';

const MicrosoftIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 23 23" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M0 0h11v11H0V0zm12 0h11v11H12V0zM0 12h11v11H0V12zm12 0h11v11H12V12z" />
  </svg>
);

const BotIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 8V4H8" />
    <rect width="16" height="12" x="4" y="8" rx="2" />
    <path d="M2 14h2" />
    <path d="M20 14h2" />
    <path d="M15 13v2" />
    <path d="M9 13v2" />
  </svg>
);

const UserIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const WindowsSection = () => {
  return (
    <section id="download" className="py-24 bg-white border-t border-border relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-ivory-50 rounded-3xl border border-border shadow-float overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            
            {/* Left Content */}
            <div className="p-8 md:p-12 lg:p-16 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-border shadow-sm mb-6 w-max">
                <MicrosoftIcon className="w-4 h-4 text-cobalt-600" />
                <span className="text-xs font-bold text-navy-900 uppercase tracking-wide">Native Windows App</span>
                <span className="px-2 py-0.5 rounded-full bg-cobalt-50 text-[10px] font-bold text-cobalt-600 border border-cobalt-200 uppercase tracking-wider">
                  Beta Version
                </span>
              </div>
              
              <h2 className="text-3xl md:text-4xl font-bold text-navy-900 tracking-tight mb-4">
                Take LexaChat to your Windows Desktop.
              </h2>
              
              <p className="text-lg text-navy-500 mb-8 leading-relaxed">
                Experience the power of LexaChat outside the browser. Download the native desktop application for dedicated focus, system-level shortcuts, and seamless integration with your Windows workflow. Currently available in <strong>Beta Version</strong>.
              </p>

              <div className="space-y-4 mb-10">
                {[
                  { icon: Zap, text: 'Faster launch and dedicated memory footprint.' },
                  { icon: ShieldCheck, text: 'Enterprise-grade security with local data storage.' },
                  { icon: Cloud, text: 'Syncs seamlessly with your cloud account.' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white border border-border flex items-center justify-center shadow-sm flex-shrink-0">
                      <item.icon className="w-4 h-4 text-cobalt-600" />
                    </div>
                    <span className="text-navy-700 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>

              <a 
                href="https://apps.microsoft.com/store/detail/9N8XCW81FHBC?cid=DevShareMCLPCS"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-6 py-3.5 bg-[#0F172A] hover:bg-navy-800 text-white font-semibold rounded-xl transition-all shadow-float w-max group"
              >
                <MicrosoftIcon className="w-5 h-5 text-white" />
                <div className="text-left">
                  <p className="text-[10px] text-gray-400 leading-none mb-1">Download for free · Beta</p>
                  <p className="text-sm leading-none">Get it on Microsoft Store</p>
                </div>
              </a>
            </div>

            {/* Right Visual (Mockup) */}
            <div className="relative bg-gradient-to-br from-ivory-100 to-ivory-200 border-t lg:border-t-0 lg:border-l border-border p-8 md:p-12 flex items-center justify-center overflow-hidden">
              {/* Abstract background grid */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#E2E8F0_1px,transparent_1px),linear-gradient(to_bottom,#E2E8F0_1px,transparent_1px)] bg-[size:32px_32px] opacity-50"></div>
              
              {/* Desktop App Mockup */}
              <div className="relative w-full max-w-md bg-white rounded-2xl border border-border shadow-2xl overflow-hidden">
                {/* Fake Windows Title Bar */}
                <div className="h-10 bg-ivory-50 border-b border-border flex items-center px-4 justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-navy-900 rounded-sm flex items-center justify-center">
                      <BotIcon className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-xs font-semibold text-navy-900">LexaChat.exe (Beta)</span>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                    <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                    <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                  </div>
                </div>

                {/* Fake Chat UI */}
                <div className="p-5 space-y-4 bg-white">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-navy-900 flex items-center justify-center flex-shrink-0">
                      <BotIcon className="w-4 h-4 text-white" />
                    </div>
                    <div className="bg-ivory-50 border border-border rounded-xl rounded-tl-sm p-3 text-sm text-navy-700 w-3/4">
                      Welcome to the desktop app! How can I help you optimize your code today?
                    </div>
                  </div>
                  <div className="flex gap-3 flex-row-reverse">
                    <div className="w-8 h-8 rounded-lg bg-ivory-200 border border-border flex items-center justify-center flex-shrink-0">
                      <UserIcon className="w-4 h-4 text-navy-600" />
                    </div>
                    <div className="bg-navy-900 text-white rounded-xl rounded-tr-sm p-3 text-sm w-3/4">
                      Can you review this React component?
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default WindowsSection;
