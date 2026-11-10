import React from 'react';
import { motion } from 'framer-motion';
import { Github, Linkedin, ExternalLink, Sparkles } from 'lucide-react';

// Modern X Logo
const XLogo = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const DeveloperCard = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-3xl border border-border shadow-float overflow-hidden group"
    >
      {/* Top Banner */}
      <div className="h-24 bg-gradient-to-r from-navy-900 to-navy-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_50%_120%,#00E5FF,transparent_70%)]" />
        <div className="absolute top-4 right-4 px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-[10px] font-medium text-white flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-cobalt-400" />
          Lead Architect
        </div>
      </div>

      <div className="px-6 pb-6 relative">
        {/* Avatar DP */}
        <div className="w-20 h-20 rounded-2xl bg-ivory-100 border-4 border-white flex items-center justify-center -mt-10 mb-4 shadow-sm relative z-10 overflow-hidden">
          <img 
            src="/image.jpeg" 
            alt="Sultan Salauddin Ansari" 
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/profile.jpeg';
            }}
          />
        </div>

        {/* Info */}
        <h3 className="text-xl font-bold text-navy-900 tracking-tight">Sultan Salauddin Ansari</h3>
        <p className="text-sm font-medium text-cobalt-600 mb-3">Full-Stack Developer</p>
        
        <p className="text-sm text-navy-500 leading-relaxed mb-6">
          Architecting the FuncLexa ecosystem. Passionate about building high-performance MERN applications, AI integrations, and seamless user experiences.
        </p>

        {/* Tech Stack Badges */}
        <div className="flex flex-wrap gap-2 mb-6">
          {['React', 'Node.js', 'MongoDB', 'Tailwind'].map((tech) => (
            <span key={tech} className="px-2.5 py-1 bg-ivory-50 border border-border rounded-md text-[11px] font-medium text-navy-700">
              {tech}
            </span>
          ))}
        </div>

        {/* Social Links */}
        <div className="flex items-center gap-2 pt-5 border-t border-border">
          <a 
            href="https://github.com/ansarisultan" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="p-2 bg-ivory-50 hover:bg-navy-900 text-navy-600 hover:text-white rounded-lg transition-colors group/icon" 
            title="GitHub @ansarisultan"
          >
            <Github className="w-4 h-4" />
          </a>
          <a 
            href="https://www.linkedin.com/in/SultanSAnsari" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="p-2 bg-ivory-50 hover:bg-[#0A66C2] text-navy-600 hover:text-white rounded-lg transition-colors" 
            title="LinkedIn SultanSAnsari"
          >
            <Linkedin className="w-4 h-4" />
          </a>
          <a 
            href="https://x.com/ansari_sultan07" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="p-2 bg-ivory-50 hover:bg-black text-navy-600 hover:text-white rounded-lg transition-colors" 
            title="X (Twitter) @ansari_sultan07"
          >
            <XLogo className="w-4 h-4" />
          </a>
          <a 
            href="https://sultanansari.online" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="p-2 bg-ivory-50 hover:bg-cobalt-600 text-navy-600 hover:text-white rounded-lg transition-colors" 
            title="Developer Portfolio"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </motion.div>
  );
};

export default DeveloperCard;
