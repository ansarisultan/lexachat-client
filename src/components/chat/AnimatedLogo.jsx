import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot } from 'lucide-react';

const AnimatedLogo = () => {
  const [phase, setPhase] = useState('logo');
  const [text, setText] = useState('');
  const targetText = "LexaChat";

  useEffect(() => {
    let timer;

    if (phase === 'logo') {
      timer = setTimeout(() => setPhase('dots'), 1500);
    } else if (phase === 'dots') {
      timer = setTimeout(() => setPhase('typing'), 1500);
    } else if (phase === 'typing') {
      let currentIndex = 0;
      const typingInterval = setInterval(() => {
        if (currentIndex <= targetText.length) {
          setText(targetText.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
          setPhase('done');
        }
      }, 120);
      return () => clearInterval(typingInterval);
    } else if (phase === 'done') {
      timer = setTimeout(() => {
        setText('');
        setPhase('logo');
      }, 3500); // Wait before looping
    }

    return () => clearTimeout(timer);
  }, [phase]);

  return (
    <div className="h-20 sm:h-28 flex items-center justify-center mb-2 sm:mb-4">
      <AnimatePresence mode="wait">
        {phase === 'logo' && (
          <motion.div
            key="logo"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
            transition={{ duration: 0.3 }}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#1A1A1A] border border-white/10 flex items-center justify-center shadow-2xl"
          >
            <Bot className="w-8 h-8 sm:w-10 sm:h-10 text-[#E5E5E5]" />
          </motion.div>
        )}

        {phase === 'dots' && (
          <motion.div
            key="dots"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
            transition={{ duration: 0.2 }}
            className="bg-[#1A1A1A] border border-white/10 shadow-2xl rounded-2xl px-5 py-4 sm:px-6 sm:py-5 flex gap-2 items-center"
          >
            <motion.div className="w-2.5 h-2.5 bg-[#E5E5E5] rounded-full" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
            <motion.div className="w-2.5 h-2.5 bg-[#E5E5E5] rounded-full" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }} />
            <motion.div className="w-2.5 h-2.5 bg-[#E5E5E5] rounded-full" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }} />
          </motion.div>
        )}

        {(phase === 'typing' || phase === 'done') && (
          <motion.h1
            key="typing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#E5E5E5] flex items-center"
          >
            {text}
            <motion.span
              className="inline-block w-1 sm:w-1.5 h-7 sm:h-10 bg-[#E5E5E5] ml-1.5 sm:ml-2 rounded-full"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
          </motion.h1>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AnimatedLogo;
