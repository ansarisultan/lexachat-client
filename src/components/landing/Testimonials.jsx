import React, { useState } from 'react';
import { 
  Star, 
  Quote, 
  ChevronLeft, 
  ChevronRight,
  Sparkles
} from 'lucide-react';

const Testimonials = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const testimonials = [
    {
  name: 'Mohammad Adnan Shakil',
  role: 'Computer Science Student',
  avatar: '👨‍💻',
  content: 'LexaChat Cloud makes it easier to experiment with AI-powered conversations while keeping projects structured. The session mode helps me maintain context across multiple study sessions.',
  rating: 5,
  highlight: 'Great for structured learning'
},
{
  name: 'Dileep MK',
  role: 'Full Stack Developer',
  avatar: '💻',
  content: 'The JWT authentication and MongoDB-backed session storage give it a real production-ready feel. It’s impressive to see both local and cloud modes implemented cleanly.',
  rating: 5,
  highlight: 'Clean architecture and implementation'
},
{
  name: 'Md Aman Ansari',
  role: 'Engineering Student',
  avatar: '📚',
  content: 'Local mode is very useful for quick testing and understanding how conversational AI flows work. The interface is smooth and easy to navigate.',
  rating: 5,
  highlight: 'Smooth and developer-friendly'
},
{
  name: 'Md Azaz Ansari',
  role: 'Tech Enthusiast',
  avatar: '🚀',
  content: 'Cloud session persistence is my favorite feature. Being able to log in and continue previous chats makes it feel like a real SaaS AI platform.',
  rating: 5,
  highlight: 'Feels like a real AI workspace'
},
{
  name: 'Prajwal Hadapad',
  role: 'Software Engineering Student',
  avatar: '🧠',
  content: 'LexaChat demonstrates a solid understanding of backend integration, authentication, and scalable design. It’s more than just a chatbot — it’s a complete AI platform.',
  rating: 5,
  highlight: 'Strong backend integration'
}

  ];

  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 
                        border border-electric-cyan/30 backdrop-blur-sm mb-4">
            <Star className="w-4 h-4 text-electric-cyan" />
            <span className="text-sm text-gray-300">Trusted by Thousands</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-electric-cyan via-neon-purple to-electric-cyan 
                           bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-shift">
              What Our Users Say
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Join the community of satisfied users who've made LexaChat their AI companion
          </p>
        </div>

        {/* Testimonials Carousel */}
        <div className="relative max-w-4xl mx-auto">
          {/* Main Card */}
          <div className="bg-card-bg/50 backdrop-blur-sm border border-gray-800 rounded-3xl p-8 md:p-12 
                        animate-fade-up relative overflow-hidden">
            {/* Background quote mark */}
            <Quote className="absolute top-8 right-8 w-24 h-24 text-gray-800 opacity-20" />

            {/* Rating */}
            <div className="flex items-center gap-1 mb-6">
              {[...Array(testimonials[currentIndex].rating)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-electric-cyan text-electric-cyan" />
              ))}
            </div>

            {/* Content */}
            <p className="text-xl md:text-2xl text-gray-200 mb-8 leading-relaxed relative z-10">
              "{testimonials[currentIndex].content}"
            </p>

            {/* Highlight */}
            <div className="inline-block px-4 py-2 rounded-full bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 
                          border border-electric-cyan/20 mb-6">
              <span className="text-sm text-electric-cyan">✨ {testimonials[currentIndex].highlight}</span>
            </div>

            {/* Author */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-electric-cyan to-neon-purple p-0.5">
                <div className="w-full h-full rounded-2xl bg-card-bg flex items-center justify-center text-2xl">
                  {testimonials[currentIndex].avatar}
                </div>
              </div>
              <div>
                <h4 className="text-xl font-semibold text-white">{testimonials[currentIndex].name}</h4>
                <p className="text-gray-400">{testimonials[currentIndex].role}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={prev}
              className="p-3 rounded-xl bg-card-bg/50 border border-gray-800 
                       hover:border-electric-cyan/30 hover:text-electric-cyan
                       transition-all duration-300 hover:scale-110 active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300
                            ${index === currentIndex 
                              ? 'w-8 bg-electric-cyan' 
                              : 'bg-gray-600 hover:bg-gray-500'}`}
                />
              ))}
            </div>

            <button
              onClick={next}
              className="p-3 rounded-xl bg-card-bg/50 border border-gray-800 
                       hover:border-electric-cyan/30 hover:text-electric-cyan
                       transition-all duration-300 hover:scale-110 active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-12">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">98%</div>
              <div className="text-sm text-gray-400">Satisfaction Rate</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">4.9/5</div>
              <div className="text-sm text-gray-400">Average Rating</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">1k+</div>
              <div className="text-sm text-gray-400">Messages Sent</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;