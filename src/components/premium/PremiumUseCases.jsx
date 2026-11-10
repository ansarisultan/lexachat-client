import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Shield, Database, Sparkles } from 'lucide-react';

const PremiumUseCases = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  const useCases = [
    {
      icon: MessageSquare,
      title: "Intelligent AI Conversations",
      description: "Engage with context-aware AI models that support your workflow.",
      colSpan: "md:col-span-2", // Wide card
      bgClass: "bg-white"
    },
    {
      icon: Shield,
      title: "Local Mode",
      description: "Run sensitive queries in your browser with local storage controls.",
      colSpan: "md:col-span-1", // Tall/Narrow card
      bgClass: "bg-gradient-to-br from-white to-ivory-50"
    },
    {
      icon: Database,
      title: "Session Mode",
      description: "Create an account to continue chats across devices when you choose.",
      colSpan: "md:col-span-1",
      bgClass: "bg-gradient-to-bl from-white to-ivory-50"
    },
    {
      icon: Sparkles,
      title: "Your Everyday AI Companion",
      description: "Share context, generate code, and write documentation with an AI copilot.",
      colSpan: "md:col-span-2", // Wide card
      bgClass: "bg-white"
    }
  ];

  return (
    <section id="solutions" className="py-32 relative overflow-hidden bg-deep-matrix border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-navy-900 tracking-tight mb-4">
            AI conversations that fit your workflow.
          </h2>
          <p className="text-lg text-navy-500 leading-relaxed">
            Whether you prefer browser-based storage or cloud-synchronized conversations, LexaChat gives you the flexibility to choose.
          </p>
        </motion.div>

        {/* Bento Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {useCases.map((useCase, index) => (
            <motion.div 
              key={index}
              variants={itemVariants}
              className={`group relative overflow-hidden rounded-3xl border border-border p-8 md:p-10 
                shadow-sm hover:shadow-float transition-all duration-500 ${useCase.colSpan} ${useCase.bgClass}`}
            >
              {/* Subtle hover gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-cobalt-50/0 to-cobalt-50/0 group-hover:from-cobalt-50/50 group-hover:to-transparent transition-colors duration-500 pointer-events-none" />

              {/* Icon Container */}
              <div className="w-12 h-12 bg-white rounded-2xl border border-border flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500 relative z-10">
                <useCase.icon className="w-6 h-6 text-navy-900 group-hover:text-cobalt-600 transition-colors" />
              </div>

              {/* Content */}
              <div className="relative z-10">
                <h3 className="text-xl font-semibold text-navy-900 mb-3 tracking-tight group-hover:text-cobalt-700 transition-colors">
                  {useCase.title}
                </h3>
                <p className="text-navy-500 text-[15px] leading-relaxed max-w-md">
                  {useCase.description}
                </p>
              </div>

              {/* Decorative corner accent */}
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-gradient-to-tl from-cobalt-100/30 to-transparent rounded-full blur-2xl group-hover:from-cobalt-200/50 transition-colors duration-500" />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default PremiumUseCases;
