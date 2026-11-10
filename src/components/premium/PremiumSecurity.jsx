import { Key, Lock, ServerOff, ShieldCheck } from 'lucide-react';

const items = [
  [
    ServerOff, 
    'Local Mode Storage', 
    'Your Local Mode conversations are stored in your browser using IndexedDB.'
  ],
  [
    Lock, 
    'Session Mode Security', 
    'Your account communicates over secure HTTPS connections, with conversations stored in cloud infrastructure.'
  ],
  [
    Key, 
    'Secure Account Access', 
    'Your account is protected through password hashing and authenticated sessions.'
  ]
];

const PremiumSecurity = () => (
  <section className="relative overflow-hidden border-t border-border bg-ivory-100 py-24">
    <div className="absolute inset-0 bg-matrix pointer-events-none" />
    <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
      <div>
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 shadow-subtle">
          <ShieldCheck className="h-4 w-4 text-cobalt-600" />
          <span className="text-xs font-medium uppercase tracking-wide text-navy-900">PRIVACY & SECURITY</span>
        </div>
        <h2 className="mb-6 text-3xl font-semibold tracking-tight text-navy-900 md:text-4xl">
          Your conversations, your storage choice.
        </h2>
        <p className="mb-8 text-lg leading-relaxed text-navy-500">
          LexaChat gives you control over how your conversations are stored. Choose browser-based Local Mode or cloud-backed Session Mode.
        </p>
        <div className="space-y-6">
          {items.map(([Icon, title, text]) => (
            <div key={title} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-white">
                <Icon className="h-5 w-5 text-navy-900" />
              </span>
              <div>
                <h3 className="mb-1 font-semibold text-navy-900">{title}</h3>
                <p className="text-sm text-navy-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-white p-6 shadow-float md:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-border pb-6">
          <h3 className="font-semibold text-navy-900">How Your Data Is Stored</h3>
          <span className="rounded border border-green-200 bg-green-50 px-2 py-1 text-xs font-medium text-green-700">Active</span>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-ivory-50 p-4">
            <div className="mb-2 flex justify-between">
              <b className="text-sm text-navy-900">Local Mode</b>
              <span className="font-mono text-xs text-navy-500">Browser Storage</span>
            </div>
            <div className="h-2 rounded-full bg-green-500" />
            <p className="mt-2 text-xs text-navy-500">
              Conversations stay in your browser's local storage.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-white p-4 opacity-90 shadow-subtle">
            <div className="mb-2 flex justify-between">
              <b className="text-sm text-navy-900">Session Mode</b>
              <span className="font-mono text-xs text-navy-500">Cloud Database</span>
            </div>
            <div className="h-2 rounded-full bg-cobalt-600" />
            <p className="mt-2 text-xs text-navy-500">
              Conversations are stored in your account and synchronized across devices.
            </p>
          </div>
        </div>
        <p className="mt-6 text-xs text-navy-400">
          * AI requests still use the configured AI service.
        </p>
      </div>
    </div>
  </section>
);

export default PremiumSecurity;
