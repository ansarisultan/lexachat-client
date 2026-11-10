import { Cpu, Database, Globe2, Network, ShieldCheck, Zap } from 'lucide-react';

const FeatureCard = ({ children, className = '' }) => <article className={`aero-glass aero-feature rounded-3xl p-8 ${className}`}>{children}</article>;

const FrostedFeatures = () => (
  <section id="platform" className="aero-bg relative overflow-hidden border-t border-white/5 px-4 py-24 md:px-8 md:py-32">
    <div className="aero-orb h-[600px] w-[600px] bg-neon-purple/10 left-1/2 top-1/4 -translate-x-1/2" />
    <div className="relative z-10 mx-auto max-w-7xl">
      <header className="mb-16 text-center md:mb-20"><p className="mb-4 text-sm font-medium uppercase tracking-[0.25em] text-electric-cyan">The platform</p><h2 className="mb-6 text-4xl font-bold text-white md:text-5xl">Architected for absolute performance.</h2><p className="mx-auto max-w-2xl text-lg text-gray-400 md:text-xl">A unified environment where a hardware-accelerated interface meets a dependable MERN backend.</p></header>
      <div id="ecosystem" className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <FeatureCard className="relative overflow-hidden md:col-span-2"><div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-electric-cyan/10 blur-3xl" /><Network className="mb-6 h-10 w-10 text-electric-cyan" /><h3 className="mb-4 text-2xl font-bold text-white">Connected AI ecosystem</h3><p className="max-w-md text-gray-400">Move between local and account modes in one cohesive experience, with responsive routing and a clean workspace at every step.</p><div className="mt-8 flex gap-3">{['Local mode', 'Account', 'Shared chat', 'Media'].map((label) => <span key={label} className="aero-glass flex-1 rounded-lg px-2 py-3 text-center text-xs text-gray-400">{label}</span>)}</div></FeatureCard>
        <FeatureCard className="relative overflow-hidden"><div className="absolute bottom-0 left-0 h-48 w-48 rounded-full bg-neon-purple/10 blur-3xl" /><ShieldCheck className="mb-6 h-10 w-10 text-neon-purple" /><h3 className="mb-4 text-2xl font-bold text-white">Local-first privacy</h3><p className="mb-8 text-gray-400">Your chats stay on this device unless you choose to sign in or share them.</p><div className="h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full w-full bg-gradient-to-r from-neon-purple to-electric-cyan" /></div><p className="mt-2 text-right text-xs text-gray-500">Private by default</p></FeatureCard>
        <FeatureCard><Zap className="mb-6 h-10 w-10 text-yellow-400" /><h3 className="mb-2 text-xl font-bold text-white">Fast by design</h3><p className="text-sm text-gray-400">Streaming responses and a carefully optimized interface keep the conversation moving.</p></FeatureCard>
        <FeatureCard className="relative overflow-hidden md:col-span-2"><div className="absolute right-0 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-neon-green/5 blur-3xl" /><div className="flex items-start justify-between gap-4"><div><Database className="mb-6 h-10 w-10 text-neon-green" /><h3 className="mb-4 text-2xl font-bold text-white">MERN backend integration</h3><p className="max-w-sm text-gray-400">Persistent cloud storage when you need it, with browser storage ready for offline use.</p></div><div className="hidden flex-col items-end gap-2 sm:flex">{['MongoDB', 'Express', 'React', 'Node'].map((item) => <span key={item} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-300">{item}</span>)}</div></div></FeatureCard>
      </div>
      <div id="enterprise" className="mt-6 aero-glass aero-feature flex flex-col items-start gap-5 rounded-3xl p-7 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-4"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5"><Globe2 className="h-6 w-6 text-electric-cyan" /></span><div><h3 className="font-semibold text-white">Built to work everywhere</h3><p className="text-sm text-gray-400">Web, desktop, and mobile-ready deployment paths.</p></div></div><Cpu className="h-8 w-8 text-neon-purple" /></div>
    </div>
  </section>
);

export default FrostedFeatures;
