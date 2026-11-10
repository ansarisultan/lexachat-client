import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bot } from 'lucide-react';

const AnimatedHeroTitle = () => {
  const [phase, setPhase] = useState('logo'); // 'logo', 'dots', 'typing', 'done'
  const [text, setText] = useState('');
  const targetText = "LexaChat";

  // Handle Phase Timers
  useEffect(() => {
    let timer;
    
    if (phase === 'logo') {
      timer = setTimeout(() => setPhase('dots'), 1500);
    } else if (phase === 'dots') {
      timer = setTimeout(() => setPhase('typing'), 1500);
    } else if (phase === 'done') {
      timer = setTimeout(() => {
        setText('');
        setPhase('logo');
      }, 4000);
    }

    return () => clearTimeout(timer);
  }, [phase]);

  // Handle Typing Effect
  useEffect(() => {
    if (phase === 'typing') {
      let currentIndex = 0;
      const typingInterval = setInterval(() => {
        if (currentIndex <= targetText.length) {
          setText(targetText.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
          setPhase('done');
        }
      }, 120); // Speed of typing

      return () => clearInterval(typingInterval);
    }
  }, [phase]);

  return (
    // Fixed height container to prevent layout shift
    <div className="h-[140px] md:h-[200px] flex items-center justify-center mb-6 w-full">
      
      {/* PHASE 1: LOGO */}
      {phase === 'logo' && (
        <motion.div
          key="logo"
          initial={{ opacity: 0, scale: 0.8, filter: 'blur(5px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.8, filter: 'blur(5px)' }}
          transition={{ duration: 0.4 }}
          className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-navy-900 flex items-center justify-center shadow-float"
        >
          <Bot className="w-10 h-10 md:w-12 md:h-12 text-white" />
        </motion.div>
      )}

      {/* PHASE 2: THINKING DOTS */}
      {phase === 'dots' && (
        <motion.div
          key="dots"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="bg-white border border-border shadow-float rounded-2xl px-8 py-5 flex gap-2.5 items-center"
        >
          <motion.div className="w-3 h-3 bg-navy-300 rounded-full" animate={{ y: [0, -8, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
          <motion.div className="w-3 h-3 bg-navy-300 rounded-full" animate={{ y: [0, -8, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }} />
          <motion.div className="w-3 h-3 bg-navy-300 rounded-full" animate={{ y: [0, -8, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }} />
        </motion.div>
      )}

      {/* PHASE 3: TYPING TEXT */}
      {(phase === 'typing' || phase === 'done') && (
        <motion.div
          key="typing"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-center"
        >
          <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-[110px] font-extrabold tracking-tighter text-cobalt-600 flex items-center">
            {text}
            <motion.span 
              className="inline-block w-2 md:w-3 h-12 sm:h-16 md:h-[90px] bg-cobalt-600 ml-2 md:ml-3 rounded-full"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
            />
          </h1>
        </motion.div>
      )}

    </div>
  );
};

export default AnimatedHeroTitle;
