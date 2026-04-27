import React from 'react';
import { Download, Monitor, Shield, Sparkles, Zap, CheckCircle, Globe } from 'lucide-react';

const DownloadSection = () => {
  const downloadFeatures = [
    { icon: Monitor, text: 'Windows 10/11 Compatible' },
    { icon: Shield, text: 'Secure & Signed Executable' },
    { icon: Zap, text: 'Native Performance' },
    { icon: Sparkles, text: 'Auto-Updates' }
  ];

  const systemRequirements = [
    'Windows 10 or Windows 11',
    '4GB RAM minimum (8GB recommended)',
    '500MB free disk space',
    'Internet connection for AI features'
  ];

  return (
    <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-electric-cyan/10 rounded-full blur-[150px] pointer-events-none" />
      
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[0.2em] text-electric-cyan font-medium mb-4">
            Desktop Application
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
            Download <span className="text-gradient">LexaChat</span> for Windows
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Get the full desktop experience with native performance, offline capabilities, 
            and seamless system integration.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Download Card */}
          <div className="relative group">
            {/* Glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-electric-cyan via-neon-purple to-electric-cyan rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
            
            <div className="relative bg-card-bg/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 sm:p-10">
              {/* App Icon Placeholder */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-electric-cyan to-neon-purple p-0.5">
                <div className="w-full h-full rounded-2xl bg-primary-bg flex items-center justify-center">
                  <span className="text-3xl sm:text-4xl font-bold text-gradient">LC</span>
                </div>
              </div>

              {/* Version Info */}
              <div className="text-center mb-8">
                <h3 className="text-2xl font-semibold text-white mb-2">LexaChat Desktop</h3>
                <p className="text-sm text-electric-cyan font-medium">Version 1.0.1</p>
                <p className="text-xs text-gray-500 mt-1">Windows Installer (.exe)</p>
              </div>

              {/* Download Button */}
              <a
                href="/downloads/LexaChat-Setup.exe"
                download
                className="group/btn relative w-full inline-flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-electric-cyan to-neon-purple rounded-xl text-white font-semibold text-lg transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,229,255,0.4)] hover:scale-[1.02]"
              >
                <Download className="w-5 h-5 transition-transform group-hover/btn:translate-y-0.5" />
                Download for Windows
              </a>

              {/* File Info */}
              <p className="text-center text-xs text-gray-500 mt-4">
                85 MB • Free Download • No Registration Required
              </p>

              {/* Features Grid */}
              <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-white/10">
                {downloadFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-electric-cyan/10 border border-electric-cyan/20 flex items-center justify-center">
                      <feature.icon className="w-5 h-5 text-electric-cyan" />
                    </div>
                    <span className="text-sm text-gray-300">{feature.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* System Requirements & Info */}
          <div className="space-y-6">
            {/* Requirements Card */}
            <div className="bg-card-bg/60 backdrop-blur border border-white/10 rounded-xl p-6 sm:p-8">
              <h4 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Monitor className="w-5 h-5 text-electric-cyan" />
                System Requirements
              </h4>
              <ul className="space-y-3">
                {systemRequirements.map((req, index) => (
                  <li key={index} className="flex items-start gap-3 text-gray-400">
                    <CheckCircle className="w-5 h-5 text-neon-green shrink-0 mt-0.5" />
                    <span className="text-sm">{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Why Desktop Card */}
            <div className="bg-gradient-to-br from-neon-purple/10 to-electric-cyan/10 border border-white/10 rounded-xl p-6 sm:p-8">
              <h4 className="text-lg font-semibold text-white mb-4">
                Why Choose Desktop?
              </h4>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-electric-cyan/20 flex items-center justify-center shrink-0">
                    <span className="text-xs text-electric-cyan font-bold">1</span>
                  </div>
                  <div>
                    <p className="text-sm text-white font-medium">Native Performance</p>
                    <p className="text-xs text-gray-500">Faster response times and smoother UI</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-neon-purple/20 flex items-center justify-center shrink-0">
                    <span className="text-xs text-neon-purple font-bold">2</span>
                  </div>
                  <div>
                    <p className="text-sm text-white font-medium">Local Storage</p>
                    <p className="text-xs text-gray-500">Your chats stay on your device</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-neon-green/20 flex items-center justify-center shrink-0">
                    <span className="text-xs text-neon-green font-bold">3</span>
                  </div>
                  <div>
                    <p className="text-sm text-white font-medium">System Integration</p>
                    <p className="text-xs text-gray-500">Global hotkeys and notifications</p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Alternative Option */}
            <div className="text-center">
              <p className="text-sm text-gray-500 mb-3">Prefer not to install?</p>
              <a
                href="https://lexachat.online"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-electric-cyan hover:text-white transition-colors text-sm font-medium"
              >
                <Globe className="w-4 h-4" />
                Use Web Version Instead →
              </a>
            </div>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-16 pt-8 border-t border-white/10">
          <div className="flex flex-wrap justify-center gap-6 text-center">
            <div className="px-6 py-3 bg-card-bg/40 rounded-lg border border-white/5">
              <p className="text-2xl font-bold text-white">100%</p>
              <p className="text-xs text-gray-500">Free Forever</p>
            </div>
            <div className="px-6 py-3 bg-card-bg/40 rounded-lg border border-white/5">
              <p className="text-2xl font-bold text-white">10K+</p>
              <p className="text-xs text-gray-500">Downloads</p>
            </div>
            <div className="px-6 py-3 bg-card-bg/40 rounded-lg border border-white/5">
              <p className="text-2xl font-bold text-white">4.9★</p>
              <p className="text-xs text-gray-500">User Rating</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DownloadSection;
