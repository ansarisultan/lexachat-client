import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Cpu, Layers, Shield, Sparkles } from 'lucide-react';

const FrostedHero = () => {
  const navigate = useNavigate();
  const cardRef = useRef(null);

  const handleMouseMove = (event) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
    card.style.setProperty('--tilt-x', `${((y / rect.height) - 0.5) * -9}deg`);
    card.style.setProperty('--tilt-y', `${((x / rect.width) - 0.5) * 9}deg`);
  };

  const resetTilt = () => {
    const card = cardRef.current;
    if (card) {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    }
  };

  return (
    <section className="aero-bg relative flex min-h-screen flex-col overflow-hidden font-sans">
      <div className="aero-orb h-[400px] w-[400px] bg-electric-cyan/20 -left-[10%] -top-[10%]" />
      <div className="aero-orb h-[500px] w-[500px] bg-neon-purple/20 -bottom-[20%] -right-[10%]" style={{ animationDelay: '-10s' }} />

      <nav className="fixed top-5 md:top-6 left-0 right-0 z-50 flex justify-center px-4 md:px-8">
        <div className="aero-glass flex w-full max-w-5xl items-center justify-between rounded-full px-4 py-3 sm:px-6">
          <button onClick={() => navigate('/')} className="flex items-center gap-3 text-left" aria-label="FuncLexa home">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-electric-cyan to-neon-purple shadow-[0_0_15px_rgba(0,229,255,0.5)]"><Sparkles className="h-4 w-4 text-white" /></span>
            <span className="font-semibold tracking-wide text-white">FuncLexa <span className="font-normal text-gray-400">| Aero</span></span>
          </button>
          <div className="hidden items-center gap-8 text-sm font-medium text-gray-300 md:flex"><a href="#platform" className="hover:text-white">Platform</a><a href="#ecosystem" className="hover:text-white">Ecosystem</a><a href="#enterprise" className="hover:text-white">Enterprise</a></div>
          <button onClick={() => navigate('/login')} className="aero-glass rounded-full px-4 py-2 text-sm text-white transition-colors hover:bg-white/10 sm:px-5">Sign In</button>
        </div>
      </nav>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 pb-16 pt-32 md:px-8 md:pb-20">
        <div className="grid w-full max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div className="aero-enter-left space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-electric-cyan"><span className="h-2 w-2 animate-pulse rounded-full bg-electric-cyan" />Experimental UI Preview</div>
            <h1 className="text-5xl font-bold leading-[1.1] tracking-tight text-white md:text-7xl">Experience the <br /><span className="bg-gradient-to-r from-electric-cyan via-white to-neon-purple bg-clip-text text-transparent">Crystal Clear</span> <br />AI Workspace.</h1>
            <p className="max-w-lg text-lg leading-relaxed text-gray-400">A spacious, frosted interface for LexaChat—deeply integrated, beautifully transparent, and relentlessly fast.</p>
            <div className="flex flex-col gap-4 pt-4 sm:flex-row">
              <button onClick={() => navigate('/chat?mode=local')} className="group rounded-2xl bg-white px-8 py-4 font-semibold text-black shadow-[0_0_40px_rgba(255,255,255,0.3)] transition-transform hover:scale-105"><span className="flex items-center justify-center gap-2">Launch Local Mode <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></span></button>
              <button onClick={() => navigate('/signup')} className="aero-glass flex items-center justify-center gap-2 rounded-2xl px-8 py-4 font-medium text-white hover:bg-white/10"><Layers className="h-5 w-5 text-neon-purple" />Create Account</button>
            </div>
          </div>

          <div className="aero-enter-right aero-perspective">
            <div ref={cardRef} onMouseMove={handleMouseMove} onMouseLeave={resetTilt} className="aero-tilt aero-glass mx-auto aspect-[4/3] w-full max-w-lg cursor-crosshair rounded-[2rem] p-2">
              <div className="aero-glare rounded-[2rem]" />
              <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[1.5rem] border border-white/5 bg-black/40 p-5 sm:p-6 aero-panel-content">
                <div className="mb-6 flex items-center justify-between"><div className="flex gap-2"><i className="h-3 w-3 rounded-full bg-red-500/80" /><i className="h-3 w-3 rounded-full bg-yellow-500/80" /><i className="h-3 w-3 rounded-full bg-green-500/80" /></div><span className="rounded-full bg-white/5 px-3 py-1 font-mono text-[10px] text-gray-400">LEXA_PROTOCOL_v2.0</span></div>
                <div className="flex-1 space-y-4"><div className="flex gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-electric-cyan/20"><Cpu className="h-4 w-4 text-electric-cyan" /></span><p className="aero-glass rounded-2xl rounded-tl-sm p-3 text-sm text-gray-300">Aero-Glass theme loaded. How can I assist with your workspace today?</p></div><div className="flex flex-row-reverse gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neon-purple/20"><Shield className="h-4 w-4 text-neon-purple" /></span><p className="rounded-2xl rounded-tr-sm border border-neon-purple/20 bg-neon-purple/10 p-3 text-sm text-white">Analyze the structural integrity of the frosted panels.</p></div></div>
                <div className="mt-4 border-t border-white/10 pt-4"><div className="aero-glass flex items-center justify-between rounded-xl p-3 text-gray-500"><span className="text-sm">Ask Lexa anything...</span><span className="flex h-6 w-6 items-center justify-center rounded bg-white/10"><ArrowRight className="h-3 w-3 text-white" /></span></div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FrostedHero;
