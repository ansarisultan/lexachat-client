import React, { useState } from 'react';
import { 
  ChevronDown, 
  HelpCircle,
  Sparkles
} from 'lucide-react';

const FAQ = ({ onOpenSupport }) => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: 'What is the difference between Local Mode and Session Mode?',
      answer: 'Local Mode stores all your conversations directly in your browser using localStorage - no account needed, maximum privacy. Session Mode requires login and stores your chats in MongoDB Atlas, allowing you to access them from any device and never lose your conversation history.',
      category: 'modes'
    },
    {
      question: 'Is my data private and secure?',
      answer: 'Absolutely! In Local Mode, your data never leaves your device. In Session Mode, we use industry-standard encryption and secure JWT authentication. Your conversations are encrypted and stored securely in MongoDB Atlas. We never share your data with third parties.',
      category: 'security'
    },
    {
      question: 'Do I need to create an account?',
      answer: 'No! You can start using LexaChat immediately in Local Mode without any signup. For cross-device sync and additional features, you can create a free account to use Session Mode.',
      category: 'general'
    },
    {
      question: 'Can I switch between modes?',
      answer: 'Yes! You can use Local Mode anytime without login. If you decide to create an account later, we provide tools to migrate your local conversations to your account, so you never lose your chat history.',
      category: 'modes'
    },
    {
      question: 'What AI model does LexaChat use?',
      answer: 'LexaChat uses state-of-the-art language models optimized for conversational AI. We currently use Groq API with models like llama3-70b-8192 for the best balance of speed and intelligence.',
      category: 'technology'
    },
    {
      question: 'Is there a limit on messages?',
      answer: 'In Local Mode, you\'re limited by your browser\'s storage (typically 5-10MB). In Session Mode with a free account, you get generous usage limits. We also offer premium plans for higher usage needs.',
      category: 'pricing'
    }
  ];

  const categories = ['all', 'modes', 'security', 'technology', 'general', 'pricing'];
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredFaqs = selectedCategory === 'all' 
    ? faqs 
    : faqs.filter(faq => faq.category === selectedCategory);

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 
                        border border-electric-cyan/30 backdrop-blur-sm mb-4">
            <HelpCircle className="w-4 h-4 text-electric-cyan" />
            <span className="text-sm text-gray-300">Got Questions?</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-electric-cyan via-neon-purple to-electric-cyan 
                           bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-shift">
              Frequently Asked Questions
            </span>
          </h2>
          <p className="text-xl text-gray-400">
            Everything you need to know about LexaChat
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-8 animate-fade-up">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-all duration-300
                        ${selectedCategory === category
                          ? 'bg-gradient-to-r from-electric-cyan/20 to-neon-purple/20 border border-electric-cyan/30 text-electric-cyan'
                          : 'bg-card-bg/50 border border-gray-800 text-gray-400 hover:text-gray-300 hover:border-gray-700'
                        }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-4 animate-fade-up">
          {filteredFaqs.map((faq, index) => (
            <div
              key={index}
              className="bg-card-bg/50 backdrop-blur-sm border border-gray-800 rounded-2xl 
                       overflow-hidden hover:border-electric-cyan/30 transition-all duration-300
                       group"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-4 flex items-center justify-between text-left"
              >
                <span className="text-lg font-medium text-white group-hover:text-electric-cyan 
                               transition-colors duration-300 pr-8">
                  {faq.question}
                </span>
                <ChevronDown className={`w-5 h-5 text-gray-400 transition-all duration-300
                                       ${openIndex === index ? 'rotate-180 text-electric-cyan' : ''}`} />
              </button>
              
              <div className={`px-6 overflow-hidden transition-all duration-300
                            ${openIndex === index ? 'pb-4 max-h-96' : 'max-h-0'}`}>
                <p className="text-gray-400 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Still have questions */}
        <div className="mt-12 text-center p-8 bg-gradient-to-r from-electric-cyan/5 to-neon-purple/5 
                      border border-gray-800 rounded-2xl">
          <Sparkles className="w-8 h-8 text-electric-cyan mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Still have questions?</h3>
          <p className="text-gray-400 mb-4">Can't find the answer you're looking for? Reach out to our support team.</p>
          <button
            onClick={() => onOpenSupport?.()}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-electric-cyan/20 to-neon-purple/20 
                           border border-electric-cyan/30 text-electric-cyan font-medium
                           hover:from-electric-cyan/30 hover:to-neon-purple/30 transition-all duration-300"
          >
            Contact Support
          </button>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
