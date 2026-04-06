import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Lock, 
  Cloud, 
  Zap, 
  Shield, 
  Globe, 
  Users,
  ChevronRight,
  Sparkles,
  Cpu,
  Database,
  Wifi,
  WifiOff
} from 'lucide-react';

const ChatModes = () => {
  const navigate = useNavigate();
  const { isAuthenticated, hasStoredToken } = useAuth();
  const [selectedMode, setSelectedMode] = useState(null);
  const canOpenSession = isAuthenticated || hasStoredToken;

  const modes = [
    {
  id: 'local',
  title: 'Local Mode',
  subtitle: 'Private & Session-Based',
  icon: Lock,
  color: 'from-electric-cyan to-neon-purple',
  gradient: 'from-electric-cyan/20 to-neon-purple/20',
  border: 'border-electric-cyan/30',
  features: [
    { icon: WifiOff, text: 'Runs without cloud sync', color: 'text-electric-cyan' },
    { icon: Database, text: 'Temporary session storage', color: 'text-neon-purple' },
    { icon: Shield, text: 'No account required', color: 'text-neon-green' },
    { icon: Zap, text: 'Direct API responses', color: 'text-electric-cyan' }
  ],
  description: 'Designed for quick interactions and development testing. Conversations remain within the active session without cloud persistence.',
  action: 'Launch Local Mode',
  stats: 'No login required'
},
{
  id: 'session',
  title: 'Session Mode',
  subtitle: 'Cloud Persistent',
  icon: Cloud,
  color: 'from-neon-purple to-electric-cyan',
  gradient: 'from-neon-purple/20 to-electric-cyan/20',
  border: 'border-neon-purple/30',
  features: [
    { icon: Wifi, text: 'Cloud-backed storage', color: 'text-electric-cyan' },
    { icon: Globe, text: 'Access across devices', color: 'text-neon-purple' },
    { icon: Users, text: 'Authenticated sessions', color: 'text-neon-green' },
    { icon: Database, text: 'MongoDB Atlas integration', color: 'text-electric-cyan' }
  ],
  description: 'Secure login enables persistent chat history, user preferences, and synchronized sessions across multiple devices.',
  action: 'Access Cloud Workspace',
  stats: 'JWT-secured authentication'
}

  ];

  const handleModeSelect = (modeId) => {
    if (modeId === 'local') {
      navigate('/chat?mode=local');
    } else {
      navigate(canOpenSession ? '/chat?mode=session' : '/login');
    }
  };

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 relative">
      {/* Section Header */}
      <div className="text-center mb-16 animate-fade-up">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 
                      border border-electric-cyan/30 backdrop-blur-sm mb-4">
          <Cpu className="w-4 h-4 text-electric-cyan" />
          <span className="text-sm text-gray-300">Two Powerful Modes</span>
        </div>
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          <span className="bg-gradient-to-r from-electric-cyan via-neon-purple to-electric-cyan 
                         bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-shift">
            Choose Your Experience
          </span>
        </h2>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Whether you value privacy or convenience, we have the perfect mode for you
        </p>
      </div>

      {/* Mode Cards */}
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {modes.map((mode) => (
            <div
              key={mode.id}
              className={`group relative bg-gradient-to-br ${mode.gradient} backdrop-blur-sm 
                        border ${mode.border} rounded-3xl p-8 hover:scale-[1.02] 
                        transition-all duration-500 cursor-pointer
                        ${selectedMode === mode.id ? 'ring-2 ring-electric-cyan shadow-xl' : ''}
                        animate-fade-up`}
              onMouseEnter={() => setSelectedMode(mode.id)}
              onMouseLeave={() => setSelectedMode(null)}
              onClick={() => handleModeSelect(mode.id)}
            >
              {/* Animated background */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent 
                            translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 rounded-3xl" />

              {/* Mode Header */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${mode.color} p-0.5`}>
                    <div className="w-full h-full rounded-2xl bg-primary-bg/90 backdrop-blur-sm 
                                  flex items-center justify-center">
                      <mode.icon className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white group-hover:text-electric-cyan 
                                 transition-colors duration-300">
                      {mode.title}
                    </h3>
                    <p className="text-sm text-gray-400">{mode.subtitle}</p>
                  </div>
                </div>
                
                {/* Popular badge */}
                {mode.id === 'session' && (
                  <div className="px-3 py-1 rounded-full bg-neon-purple/20 border border-neon-purple/30">
                    <span className="text-xs text-neon-purple font-semibold">POPULAR</span>
                  </div>
                )}
              </div>

              {/* Description */}
              <p className="text-gray-300 mb-6 leading-relaxed">
                {mode.description}
              </p>

              {/* Features */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                {mode.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <feature.icon className={`w-4 h-4 ${feature.color}`} />
                    <span className="text-sm text-gray-400">{feature.text}</span>
                  </div>
                ))}
              </div>

              {/* Stats & CTA */}
              <div className="flex items-center justify-between pt-6 border-t border-gray-800">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-neon-purple" />
                  <span className="text-sm text-gray-400">{mode.stats}</span>
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleModeSelect(mode.id);
                  }}
                  className="group/btn flex items-center gap-2 px-6 py-3 rounded-xl 
                           bg-gradient-to-r from-electric-cyan/20 to-neon-purple/20 
                           border border-electric-cyan/30 text-electric-cyan
                           hover:from-electric-cyan/30 hover:to-neon-purple/30
                           transition-all duration-300"
                >
                  <span className="font-medium">{mode.action}</span>
                  <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Floating particles for hover effect */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1 h-1 bg-electric-cyan/30 rounded-full opacity-0 
                              group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      top: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                      animation: `float ${2 + Math.random() * 3}s infinite`,
                      animationDelay: `${i * 0.2}s`
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Comparison Table */}
      <div className="max-w-4xl mx-auto mt-16">
        <div className="bg-card-bg/50 backdrop-blur-sm rounded-2xl border border-gray-800 p-6">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-electric-cyan" />
            Mode Comparison
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left py-3 text-gray-400 font-medium">Feature</th>
                  <th className="text-center py-3 text-electric-cyan font-medium">Local Mode</th>
                  <th className="text-center py-3 text-neon-purple font-medium">Session Mode</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { feature: 'Storage', local: 'Browser Local', session: 'MongoDB Atlas' },
                  { feature: 'Login Required', local: '❌ No', session: '✅ Yes' },
                  { feature: 'Cross-device Sync', local: '❌ No', session: '✅ Yes' },
                  // { feature: 'Offline Access', local: '✅ Yes', session: '❌ No' },
                  { feature: 'Privacy Level', local: 'Maximum', session: 'High' },
                  { feature: 'Storage Limit', local: '5-10MB', session: 'Unlimited' },
                  { feature: 'Backup', local: 'Manual', session: 'Automatic' }
                ].map((row, idx) => (
                  <tr key={idx} className="border-b border-gray-800/50">
                    <td className="py-3 text-gray-300">{row.feature}</td>
                    <td className="text-center py-3 text-gray-400">{row.local}</td>
                    <td className="text-center py-3 text-gray-400">{row.session}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChatModes;
