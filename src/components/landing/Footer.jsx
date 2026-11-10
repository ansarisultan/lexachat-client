import React from 'react';
import { 
  Bot, 
  Github, 
  Linkedin, 
  Mail,
  Globe,
  Heart,
  Sparkles
} from 'lucide-react';

const XLogo = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { name: 'Features', href: '#features' },
      { name: 'Modes', href: '#modes' },
      { name: 'Pricing', href: '#pricing' },
      { name: 'FAQ', href: '#faq' }
    ],
    company: [
      { name: 'About', href: '#about' },
      { name: 'Blog', href: '#blog' },
      { name: 'Careers', href: '#careers' },
      { name: 'Contact', href: '#contact' }
    ],
    resources: [
      { name: 'Documentation', href: '#docs' },
      { name: 'API Reference', href: '#api' },
      { name: 'Status', href: '#status' },
      { name: 'Support', href: '#support' }
    ],
    legal: [
      { name: 'Privacy', href: '#privacy' },
      { name: 'Terms', href: '#terms' },
      { name: 'Security', href: '#security' },
      { name: 'Cookies', href: '#cookies' }
    ]
  };

  const socialLinks = [
    { icon: Github, href: 'https://github.com/ansarisultan', label: 'GitHub' },
    { icon: XLogo, href: 'https://x.com/ansari_sultan07', label: 'X (Twitter)' },
    { icon: Linkedin, href: 'https://www.linkedin.com/in/SultanSAnsari', label: 'LinkedIn' },
    { icon: Globe, href: 'https://sultanansari.online', label: 'Portfolio' },
    { icon: Mail, href: 'mailto:funclexa.app@gmail.com', label: 'Email' }
  ];

  return (
    <footer className="relative border-t border-gray-800/50 bg-primary-bg/95 backdrop-blur-xl">
      {/* Background effect */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-electric-cyan to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-purple p-0.5">
                <div className="w-full h-full rounded-xl bg-primary-bg flex items-center justify-center">
                  <Bot className="w-6 h-6 text-electric-cyan" />
                </div>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-electric-cyan to-neon-purple 
                             bg-clip-text text-transparent">
                FuncLexa
              </span>
            </div>
            <p className="text-gray-400 mb-4 text-sm leading-relaxed">
              The future of AI conversations. Experience intelligent, private, and seamless interactions with our cutting-edge chatbot.
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  className="p-2 rounded-lg bg-card-bg/50 border border-gray-800 
                           hover:border-electric-cyan/30 hover:text-electric-cyan
                           transition-all duration-300 group"
                  aria-label={social.label}
                >
                  <social.icon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                </a>
              ))}
            </div>
          </div>

          {/* Links Columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-white font-semibold mb-4 capitalize">{category}</h3>
              <ul className="space-y-2">
                {links.map((link, index) => (
                  <li key={index}>
                    <a
                      href={link.href}
                      className="text-gray-400 hover:text-electric-cyan text-sm 
                               transition-colors duration-300 flex items-center gap-1 group"
                    >
                      <span className="w-0 group-hover:w-2 h-px bg-electric-cyan transition-all duration-300" />
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-800/50 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span>© {currentYear} LexaChat. All rights reserved.</span>
            <span className="w-1 h-1 rounded-full bg-gray-700" />
            <span className="flex items-center gap-1">
              Made with <Heart className="w-3 h-3 text-neon-green fill-neon-green" /> by FuncLexa
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 
                          border border-electric-cyan/20">
              <Sparkles className="w-3 h-3 text-electric-cyan" />
              <span className="text-xs text-gray-300">v2.0.0</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse" />
              <span className="text-xs text-gray-400">All systems operational</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
