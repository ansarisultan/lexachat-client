import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hero from './Hero';
import Features from './Features';
import ChatModes from './ChatModes';
import HowItWorks from './HowItWorks';
import Testimonials from './Testimonials';
import Stats from './Stats';
import FAQ from './FAQ';
import Navbar from './Navbar';
import Footer from './Footer';

const SupportPopup = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-electric-cyan/30 bg-secondary-bg/95 p-6 shadow-[0_0_45px_rgba(0,229,255,0.25)] animate-soft-rise">
        <p className="text-xs uppercase tracking-[0.2em] text-electric-cyan">Contact Support</p>
        <h3 className="text-2xl font-semibold text-white mt-2">FuncLexa Support Desk</h3>
        <p className="text-sm text-gray-400 mt-3">
          Reach us for technical help, account issues, or collaboration inquiries.
        </p>

        <div className="mt-5 space-y-3">
          <a
            href="mailto:funclexa.app@gmail.com"
            className="block rounded-xl border border-gray-700 bg-card-bg/60 px-4 py-3 text-sm text-gray-200 hover:border-electric-cyan/40"
          >
            funclexa.app@gmail.com
          </a>
          <a
            href="https://funclexa.me"
            target="_blank"
            rel="noreferrer"
            className="block rounded-xl border border-gray-700 bg-card-bg/60 px-4 py-3 text-sm text-gray-200 hover:border-neon-purple/40"
          >
            https://funclexa.me
          </a>
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-gradient-to-r from-electric-cyan to-neon-purple px-4 py-2.5 text-white font-medium"
        >
          Close
        </button>
      </div>
    </div>
  );
};

const SectionReveal = ({ children, delay = 0, sectionId }) => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={sectionId}
      ref={sectionRef}
      className={`reveal-section section-sheen ${visible ? 'is-visible' : ''}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </section>
  );
};

const LandingPage = () => {
  const [showSupportPopup, setShowSupportPopup] = useState(false);
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches;
  const particleCount = isMobile ? 18 : 42;

  const particles = useMemo(
    () =>
      [...Array(particleCount)].map(() => ({
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 5}s`,
        animationDuration: `${3 + Math.random() * 5}s`
      })),
    [particleCount]
  );

  // SEO Optimization - Add meta tags dynamically
  useEffect(() => {
    document.title = "LexaChat - Futuristic AI Chatbot | Powered by Advanced AI";
    
    // Meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.name = 'description';
      document.head.appendChild(metaDescription);
    }
    metaDescription.content = "Experience the future of conversation with LexaChat - an advanced AI chatbot with local and cloud modes. Fast, secure, and intelligent responses.";

    // Meta keywords
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content = "AI chatbot, artificial intelligence, machine learning, natural language processing, conversational AI, future tech, digital assistant";

    // Open Graph tags for social sharing
    const ogTags = [
      { property: 'og:title', content: 'LexaChat - Futuristic AI Chatbot' },
      { property: 'og:description', content: 'Experience the next generation of AI conversations with LexaChat' },
      { property: 'og:type', content: 'website' },
      { property: 'og:image', content: '/og-image.png' }
    ];

    ogTags.forEach(tag => {
      let meta = document.querySelector(`meta[property="${tag.property}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('property', tag.property);
        document.head.appendChild(meta);
      }
      meta.content = tag.content;
    });

    // Twitter card
    let twitterCard = document.querySelector('meta[name="twitter:card"]');
    if (!twitterCard) {
      twitterCard = document.createElement('meta');
      twitterCard.name = 'twitter:card';
      document.head.appendChild(twitterCard);
    }
    twitterCard.content = 'summary_large_image';

    // Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.origin;

  }, []);

  return (
    <div className="min-h-screen bg-primary-bg overflow-x-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Animated gradient orbs */}
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-16 left-4 sm:left-10 w-56 h-56 sm:w-96 sm:h-96 bg-electric-cyan/20 rounded-full blur-[96px] sm:blur-[128px] animate-pulse-slow" />
          <div className="absolute bottom-12 right-2 sm:right-10 w-64 h-64 sm:w-[500px] sm:h-[500px] bg-neon-purple/20 rounded-full blur-[96px] sm:blur-[128px] animate-pulse-slow delay-1000" />
          <div className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] lg:w-[600px] lg:h-[600px] bg-neon-green/10 rounded-full blur-[128px] animate-pulse-slow delay-2000" />
        </div>
        
        {/* Grid overlay */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />
        
        {/* Floating particles */}
        <div className="absolute inset-0">
          {particles.map((particle, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-electric-cyan/30 rounded-full animate-float"
              style={particle}
            />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10">
        <Navbar onOpenSupport={() => setShowSupportPopup(true)} />
        <SectionReveal sectionId="home">
          <Hero />
        </SectionReveal>
        <SectionReveal delay={100} sectionId="stats">
          <Stats />
        </SectionReveal>
        <SectionReveal delay={120} sectionId="features">
          <Features />
        </SectionReveal>
        <SectionReveal delay={140} sectionId="modes">
          <ChatModes />
        </SectionReveal>
        <SectionReveal delay={160} sectionId="how-it-works">
          <HowItWorks />
        </SectionReveal>
        <SectionReveal delay={180} sectionId="testimonials">
          <Testimonials />
        </SectionReveal>
        <SectionReveal delay={200} sectionId="security">
          <FAQ onOpenSupport={() => setShowSupportPopup(true)} />
        </SectionReveal>
        <SectionReveal delay={220}>
          <Footer />
        </SectionReveal>
        <div className="text-center pb-10 px-4">
          <p className="text-sm text-gray-400">A part of FuncLexa project</p>
        </div>
      </div>

      <SupportPopup open={showSupportPopup} onClose={() => setShowSupportPopup(false)} />
    </div>
  );
};

export default LandingPage;
