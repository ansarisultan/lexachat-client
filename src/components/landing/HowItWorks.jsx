import React, { useState } from 'react';
import { 
  UserPlus, 
  MessageSquare, 
  Bot, 
  Zap,
  Sparkles,
  ArrowRight
} from 'lucide-react';

const HowItWorks = () => {
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const steps = [
    {
      icon: UserPlus,
      title: 'Choose Your Mode',
      description: 'Select between private local mode or feature-rich session mode with cloud sync.',
      color: 'from-electric-cyan/20 to-electric-cyan/5',
      border: 'border-electric-cyan/20'
    },
    {
      icon: MessageSquare,
      title: 'Start Chatting',
      description: 'Type your question or select from our curated list of example prompts.',
      color: 'from-neon-purple/20 to-neon-purple/5',
      border: 'border-neon-purple/20'
    },
    {
      icon: Bot,
      title: 'Get AI Response',
      description: 'Receive instant, intelligent responses powered by advanced language models.',
      color: 'from-neon-green/20 to-neon-green/5',
      border: 'border-neon-green/20'
    },
    {
      icon: Zap,
      title: 'Save & Continue',
      description: 'Your conversations are automatically saved. Continue anytime.',
      color: 'from-electric-cyan/20 to-neon-purple/5',
      border: 'border-electric-cyan/20'
    }
  ];

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 
                        border border-electric-cyan/30 backdrop-blur-sm mb-4">
            <Zap className="w-4 h-4 text-electric-cyan" />
            <span className="text-sm text-gray-300">Simple & Intuitive</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-electric-cyan via-neon-purple to-electric-cyan 
                           bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-shift">
              How It Works
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Get started in minutes with our streamlined process
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connection Line */}
          <div className="absolute top-24 left-0 right-0 h-0.5 bg-gradient-to-r from-electric-cyan via-neon-purple to-electric-cyan 
                        hidden lg:block opacity-30" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div
                key={index}
                className="relative group animate-fade-up"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {/* Step Number */}
                <div className="absolute -top-4 -left-4 w-12 h-12 rounded-full bg-gradient-to-r 
                              from-electric-cyan to-neon-purple flex items-center justify-center 
                              text-white font-bold text-xl shadow-lg z-10
                              group-hover:scale-110 transition-transform duration-300">
                  {index + 1}
                </div>

                {/* Card */}
                <div className={`bg-gradient-to-br ${step.color} backdrop-blur-sm 
                              border ${step.border} rounded-2xl p-8 pt-12 h-full
                              hover:scale-[1.02] hover:shadow-xl transition-all duration-500
                              relative overflow-hidden`}>
                  
                  {/* Icon */}
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${step.color.replace('/20', '/30')} 
                                flex items-center justify-center mb-6 group-hover:scale-110 
                                group-hover:rotate-3 transition-all duration-300`}>
                    <step.icon className="w-8 h-8 text-white" />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-electric-cyan 
                               transition-colors duration-300">
                    {step.title}
                  </h3>
                  <p className="text-gray-400 leading-relaxed">
                    {step.description}
                  </p>

                  {/* Arrow for desktop */}
                  {index < steps.length - 1 && (
                    <div className="absolute -right-4 top-1/2 -translate-y-1/2 hidden lg:block">
                      <ArrowRight className="w-6 h-6 text-gray-600 group-hover:text-electric-cyan 
                                           group-hover:translate-x-2 transition-all duration-300" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Demo Video */}
        <div className="mt-16 relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-electric-cyan to-neon-purple rounded-3xl blur-xl opacity-30" />
          <div className="relative bg-card-bg/50 backdrop-blur-sm border border-gray-800 rounded-3xl p-5 sm:p-6 md:p-8 
                        flex items-stretch justify-between flex-col lg:flex-row gap-6 lg:gap-8">
            <div className="lg:max-w-sm">
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">Ready to experience the future?</h3>
              <p className="text-gray-400">Join thousands of users already using LexaChat daily.</p>
              <div className="mt-4 inline-flex items-center gap-2 text-xs text-electric-cyan bg-electric-cyan/10 border border-electric-cyan/30 rounded-full px-3 py-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Live product walkthrough
              </div>
              <div className="mt-4 space-y-2">
                <p className="text-sm text-gray-300">What you will see:</p>
                <p className="text-xs text-gray-400">1. Switching between Local and Session Mode</p>
                <p className="text-xs text-gray-400">2. Cloud sync and premium chat flow</p>
                <p className="text-xs text-gray-400">3. Fast onboarding from landing to chat</p>
              </div>
            </div>

            <div className="w-full lg:flex-1">
              <div className="relative rounded-2xl overflow-hidden border border-electric-cyan/30 bg-primary-bg/60">
                {!videoReady && !videoFailed && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-primary-bg/70">
                    <div className="flex items-center gap-2 text-sm text-electric-cyan">
                      <div className="w-4 h-4 border-2 border-electric-cyan border-t-transparent rounded-full animate-spin" />
                      Loading demo video...
                    </div>
                  </div>
                )}
               <video
  className="w-full aspect-video object-cover"
  autoPlay
  loop
  muted
  controls
  playsInline
  preload="auto"
  poster="/svg.png"
  onLoadedData={() => setVideoReady(true)}
  onError={() => {
    setVideoFailed(true);
    setVideoReady(false);
  }}
  controlsList="nodownload"
>
  <source src="/lexachat.mp4" type="video/mp4" />
  Your browser does not support the video tag.
</video>

              </div>
              {videoFailed && (
                <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  Video could not load. Ensure <code className="text-red-200">client/public/lexachat.mp4</code> exists.
                </div>
              )}
              <p className="text-[11px] text-gray-500 mt-2">
                lexachat <code className="text-electric-cyan">www.funclexa.me</code>
              </p>
              {/* <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="px-3 py-1.5 rounded-lg text-xs border border-electric-cyan/30 text-electric-cyan hover:bg-electric-cyan/10"
                >
                  Back to Top
                </button>
                <button
                  onClick={() => window.location.assign('/signup')}
                  className="px-3 py-1.5 rounded-lg text-xs border border-neon-purple/30 text-neon-purple hover:bg-neon-purple/10"
                >
                  Create Account
                </button>
              </div> */}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
