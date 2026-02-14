import React from 'react';
import { 
  Brain, 
  Rocket, 
  Shield, 
  Zap, 
  Globe, 
  Cpu,
  Lock,
  Cloud,
  Sparkles
} from 'lucide-react';

const Features = () => {
  const features = [
   {
  icon: Brain,
  title: 'Context-Aware AI Engine',
  description: 'Designed to maintain conversational context across messages, enabling structured reasoning, code assistance, and problem-solving within active sessions.',
  color: 'from-electric-cyan/20 to-electric-cyan/5',
  border: 'border-electric-cyan/20',
  iconColor: 'text-electric-cyan'
},
{
  icon: Zap,
  title: 'Optimized API Performance',
  description: 'Built on an efficient MERN architecture with low-latency API routing and fast response handling for a smooth real-time chat experience.',
  color: 'from-neon-purple/20 to-neon-purple/5',
  border: 'border-neon-purple/20',
  iconColor: 'text-neon-purple'
},
{
  icon: Shield,
  title: 'Secure Authentication System',
  description: 'JWT-based authentication with protected routes and encrypted password storage ensures controlled and secure access to user accounts.',
  color: 'from-neon-green/20 to-neon-green/5',
  border: 'border-neon-green/20',
  iconColor: 'text-neon-green'
},
{
  icon: Cloud,
  title: 'Cloud Persistent Storage',
  description: 'MongoDB Atlas-backed cloud storage allows chat sessions and user data to remain accessible across devices with secure synchronization.',
  color: 'from-electric-cyan/20 to-neon-purple/5',
  border: 'border-electric-cyan/20',
  iconColor: 'text-electric-cyan'
},
{
  icon: Lock,
  title: 'Local Mode Execution',
  description: 'Operate without cloud persistence using local session handling, ideal for development, testing, or privacy-focused workflows.',
  color: 'from-neon-purple/20 to-electric-cyan/5',
  border: 'border-neon-purple/20',
  iconColor: 'text-neon-purple'
},
{
  icon: Cpu,
  title: 'Modular AI Architecture',
  description: 'Structured backend design allows flexible integration of AI providers, scalable API expansion, and future feature enhancements.',
  color: 'from-neon-green/20 to-electric-cyan/5',
  border: 'border-neon-green/20',
  iconColor: 'text-neon-green'
}

  ];

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 relative">
      {/* Section Header */}
      <div className="text-center mb-16 animate-fade-up">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 
                      border border-electric-cyan/30 backdrop-blur-sm mb-4">
          <Sparkles className="w-4 h-4 text-electric-cyan" />
          <span className="text-sm text-gray-300">Powerful Features</span>
        </div>
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          <span className="bg-gradient-to-r from-electric-cyan via-neon-purple to-electric-cyan 
                         bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-shift">
            Built for the Future
          </span>
        </h2>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Experience the perfect blend of cutting-edge AI technology and intuitive design
        </p>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`group bg-gradient-to-br ${feature.color} backdrop-blur-sm 
                        border ${feature.border} rounded-2xl p-8
                        hover:scale-[1.02] hover:shadow-xl transition-all duration-500
                        animate-fade-up relative overflow-hidden`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Animated background effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent 
                            translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              
              {/* Icon */}
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color.replace('/20', '/30')} 
                            flex items-center justify-center mb-6 group-hover:scale-110 
                            group-hover:rotate-3 transition-all duration-300`}>
                <feature.icon className={`w-7 h-7 ${feature.iconColor}`} />
              </div>

              {/* Content */}
              <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-electric-cyan 
                           transition-colors duration-300">
                {feature.title}
              </h3>
              <p className="text-gray-400 leading-relaxed">
                {feature.description}
              </p>

              {/* Hover indicator */}
              <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 
                            transition-opacity duration-300">
                <div className="w-8 h-8 rounded-full bg-electric-cyan/20 flex items-center justify-center">
                  <Rocket className="w-4 h-4 text-electric-cyan" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;