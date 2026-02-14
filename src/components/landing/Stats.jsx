import React from 'react';
import { Users, MessageSquare, Zap, Globe } from 'lucide-react';

const Stats = () => {
  const stats = [
    {
      icon: Users,
      value: '100+',
      label: 'Active Users',
      color: 'from-electric-cyan/20 to-electric-cyan/5',
      border: 'border-electric-cyan/20'
    },
    {
      icon: MessageSquare,
      value: '1k+',
      label: 'Messages Processed',
      color: 'from-neon-purple/20 to-neon-purple/5',
      border: 'border-neon-purple/20'
    },
    {
      icon: Zap,
      value: '<250ms',
      label: 'Avg Response Time',
      color: 'from-neon-green/20 to-neon-green/5',
      border: 'border-neon-green/20'
    },
    {
      icon: Globe,
      value: 'Persistent',
      label: 'Cloud Sync Storage',
      color: 'from-electric-cyan/20 to-neon-purple/5',
      border: 'border-electric-cyan/20'
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {stats.map((stat, index) => (
            <div
              key={index}
              className={`group bg-gradient-to-br ${stat.color} backdrop-blur-sm 
                        border ${stat.border} rounded-2xl p-6 text-center
                        hover:scale-105 transition-all duration-300 cursor-default
                        animate-fade-up`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={`w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br ${stat.color.replace('/20', '/30')} 
                            flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
              <div className="text-sm text-gray-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;