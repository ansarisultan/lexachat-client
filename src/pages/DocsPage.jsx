import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import { ArrowLeft, Menu, X, Search, BookOpen, Layers, Shield, Code, Cpu, Smartphone, HelpCircle, Terminal } from 'lucide-react';

// --- FULL OFFICIAL DOCUMENTATION TEXT WITH PROPER HEADINGS & FORMATTING ---
const documentationContent = `
# 1. Introduction

## 1.1 What is LexaChat?

**LexaChat** is an AI-powered conversational assistant and developer productivity platform designed to make intelligent conversations, technical problem-solving, and everyday productivity more accessible.

Developed by **Sultan Salauddin Ansari** under the **FuncLexa ecosystem**, LexaChat combines an interactive AI chat experience with flexible data management, privacy-conscious workflows, and developer-oriented capabilities.

Unlike a conventional chat interface, LexaChat provides two distinct operating modes:

- **Local Mode:** Manage conversations using browser-based storage, with instant import and export capabilities. No account required.
- **Session Cloud Mode:** Authenticate through a verified user account and synchronize conversations seamlessly with cloud storage.

LexaChat is designed for developers, students, professionals, and individuals who need an accessible AI workspace for learning, coding, debugging, research, and general problem-solving.

## 1.2 Product Vision

The vision behind LexaChat is to create a unified AI workspace that balances accessibility, productivity, and user control.

Its core principles are:

- **Flexibility:** Choose how conversations are managed—locally or synchronized.
- **Privacy-conscious design:** Provide local conversation storage as an alternative to cloud synchronization.
- **Productivity:** Support technical and non-technical workflows with fast responses and rich Markdown.
- **Accessibility:** Offer a consistent conversational experience across supported platforms.
- **Developer experience:** Make coding, debugging, and technical exploration easier.

## 1.3 Who is LexaChat for?

LexaChat is designed for:

| Audience | Use cases | Key Benefits |
|---|---|---|
| **Developers** | Coding assistance, debugging, code explanations, API design | Fast response times, syntax highlighting, prompt editing |
| **Students** | Learning computer science, academic research, concept explanations | Clear breakdowns, multi-language support, local privacy |
| **Professionals** | Technical writing, brainstorming, workflow automation | Structured documentation, cloud synchronization |
| **Technical teams** | Architecture review, problem-solving, debugging | Easy sharing, repeatable prompts, clean code formatting |
| **General users** | Everyday queries, drafting content, intelligent conversations | Accessible UI, dark/light themes, zero setup required |

---

# 2. Core Features

## 2.1 AI-Powered Conversations

LexaChat provides an interactive conversational workspace for communicating with state-of-the-art AI models.

Key capabilities:
- **Contextual Responses:** Multi-turn dialogue with memory of previous messages within the conversation.
- **Explanations on Demand:** Generate comprehensive explanations for complex programming and conceptual topics.
- **Brainstorming & Solution Design:** Explore alternative technical approaches with immediate feedback.
- **Response Regeneration:** Re-evaluate and generate alternative answers when an alternate angle is needed.
- **Live Streamed Output:** Progressive rendering with real-time feedback and smooth typewriter animation.

## 2.2 Dual-Mode Architecture

One of LexaChat's defining innovations is its **dual-mode architecture**, giving users full authority over their data residency.

### Local Mode

Local Mode is designed for users who prioritize privacy and prefer managing their conversation history directly within their browser.

**How it works:**
1. Open LexaChat.
2. Select **Local Mode**.
3. Start a conversation immediately without logging in.
4. Conversation history is persisted securely in the browser's \`localStorage\`.
5. Export your conversations as JSON files anytime to create permanent backups.

> [!NOTE]
> Local Mode stores history in browser storage. Clearing browser site data or switching browsers will reset local chats. Always export important conversations periodically to keep backups. Local conversation storage does not mean AI inference is offline; inference requests are transmitted securely to the configured AI service.

### Session Cloud Mode

Session Cloud Mode provides authenticated access to synchronized conversations across all your devices.

**How it works:**
1. Register or sign in to your LexaChat account.
2. Complete email verification using OTP (One-Time Password).
3. Access your JWT-authenticated session.
4. Conversations are automatically synchronized with the backend and persistent MongoDB storage.
5. Pick up right where you left off from any supported browser or desktop app.

### Local Mode vs Session Cloud Mode

| Capability | Local Mode | Session Cloud Mode |
|---|---|---|
| **Account Required** | No | Yes |
| **Chat Storage** | Browser \`localStorage\` | MongoDB Cloud Database |
| **Authentication** | None needed | JWT Token + Email OTP |
| **Cloud Synchronization** | Disabled (Local only) | Automatic across devices |
| **Import / Export** | Fully supported (JSON) | Supported via account controls |
| **Privacy Scope** | Device & browser bound | Encrypted session in cloud |

---

# 3. Getting Started

## 3.1 Accessing LexaChat

LexaChat is available through multiple access channels:
- **Official Web Application:** [https://lexachat.online](https://lexachat.online)
- **Windows Desktop Application:** Available for Windows 10/11 with native desktop notifications.
- **Microsoft Store:** Verified distribution for Windows devices.

## 3.2 Starting Your First Conversation

Follow these straightforward steps to begin:

1. Navigate to [https://lexachat.online](https://lexachat.online).
2. Choose your operating mode:
   - Click **Try Local Mode** to start immediately with no signup.
   - Click **Get Started** to create a verified cloud account.
3. Open the conversation composer at the bottom of the screen.
4. Type your prompt (e.g. \`Explain React hooks with practical code\`).
5. Press **Enter** or click the **Send** button.
6. Review the AI response and continue the conversation with follow-ups.

## 3.3 Understanding the Chat Interface

The interface is structured for high productivity:

- **Sidebar:** Manage, rename, search, and delete conversations.
- **New Chat Button:** Initiate a fresh conversation context instantly.
- **Conversation Thread:** Clean message bubbles with syntax highlighting.
- **Message Composer:** Supports multi-line input, keyboard shortcuts (\`Shift+Enter\`), and attachments.
- **Response Actions:** Copy message, regenerate response, or branch the conversation.
- **Theme Switcher:** Seamlessly toggle between Light and Dark modes.

---

# 4. Developer Productivity Features

## 4.1 Coding Assistance

LexaChat excels at developer-focused workflows:
- Generating clean boilerplate and component code.
- Explaining complex design patterns, algorithms, and libraries.
- Converting algorithms between languages (e.g., Python to TypeScript, C++ to Rust).
- Reviewing pull requests and suggesting performance optimizations.

\`\`\`javascript
// Example: Memoized computation in React
import React, { useMemo } from 'react';

const ExpensiveList = ({ items, filterText }) => {
  const filteredItems = useMemo(() => {
    return items.filter(item => item.name.toLowerCase().includes(filterText.toLowerCase()));
  }, [items, filterText]);

  return (
    <ul>
      {filteredItems.map(item => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  );
};
\`\`\`

## 4.2 Debugging Assistance

When encountering bugs, provide LexaChat with:
1. Error message and stack trace.
2. The relevant snippet of code.
3. Expected behavior vs. actual behavior.

## 4.3 Markdown Rendering

LexaChat renders GitHub Flavored Markdown (GFM) including:
- Formatted tables with alignment.
- Syntax-highlighted code fences with copy buttons.
- Nested ordered and unordered lists.
- Blockquotes and emphasized notes.

## 4.4 Code Rendering

Code blocks display syntax highlighting with language detection, line numbers, and a 1-click clipboard copy utility for maximum developer ergonomics.

## 4.5 Response Regeneration

If an initial answer is incomplete or you want an alternate approach, click **Regenerate** to generate a fresh perspective without losing prior messages.

## 4.6 Prompt Editing

Refine previous prompts directly in the timeline. Editing an earlier prompt branches the conversation, allowing you to explore different query variations.

## 4.7 Attachments

Attach relevant code files, configuration files, and documents directly to your prompts to give the AI rich situational context.

---

# 5. Account Management and Authentication

## 5.1 Account Registration

Session Cloud Mode registration requires:
1. Entering your name, valid email address, and secure password.
2. An automated verification email containing an OTP code is dispatched.
3. Submitting the OTP verifies your identity and activates the cloud session.

## 5.2 OTP Email Verification

One-Time Passwords enhance security by ensuring users own their registered email address:
- Codes are valid for 10 minutes.
- Rate-limited generation prevents brute-force attempts.
- Re-send triggers become active after a brief cooldown.

## 5.3 JWT Authentication

Authenticated API requests utilize standard JSON Web Tokens (JWT):
- Stateless authentication headers.
- Automatic session refreshing.
- Secure token storage adhering to web standards.

## 5.4 Session Management

- Sign out safely from shared computers.
- Sessions automatically invalidate upon token expiration or password changes.

---

# 6. Privacy and Data Management

## 6.1 Local Data Storage

In Local Mode, your conversations never leave your device's browser database (\`localStorage\`). 
- No telemetry or tracking on chat contents.
- Instant, client-side conversation deletion.
- Full offline availability of previously stored chat histories.

## 6.2 Cloud Data Storage

In Session Cloud Mode, conversations are encrypted in transit via TLS and persisted in MongoDB. Backups and access controls ensure high reliability.

## 6.3 Data Management

LexaChat provides built-in tools for data portability:
- **Export Data:** Export your complete chat archive in portable JSON format.
- **Import Data:** Restore previously exported conversations anytime.
- **Purge History:** Delete individual conversations or clear your entire history with one click.

## 6.4 Privacy Considerations

- Do not include sensitive API keys, database credentials, or private keys in prompts.
- Review AI-generated suggestions before applying them to production systems.

---

# 7. Application Architecture

## 7.1 Architecture Overview

LexaChat employs a decoupled, modern architecture:

\`\`\`
Browser Application (React + Vite)
       │
       ├── Local Mode ──> localStorage (Browser Persistence)
       │
       └── Cloud Mode ──> Express.js API (JWT Auth) ──> MongoDB Database
                                  │
                                  └── AI Inference Engine
\`\`\`

## 7.2 Technology Overview

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS, Framer Motion, Lucide Icons |
| **Markdown** | React-Markdown, Remark-GFM, Rehype-Slug, Rehype-Autolink |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB with Mongoose ODM |
| **Auth** | JWT (JSON Web Tokens), BCrypt, Email OTP verification |
| **Desktop** | Electron desktop runtime with native integration |

## 7.3 Frontend Architecture

Built on React 19 and Vite for instantaneous HMR, optimized production bundles, and snappy client-side routing.

## 7.4 Backend Architecture

RESTful Express.js service providing modular routes, rate limiting, helmet security headers, and structured error responses.

## 7.5 Database Architecture

MongoDB collections optimized for user accounts, conversation threads, and message history with indexed timestamps.

---

# 8. Interface and Customization

## 8.1 User Interface

A distraction-free, clean workspace designed for long coding and writing sessions with high typographic legibility.

## 8.2 Themes

Full support for Light and Dark modes with automatic synchronization to your system's color scheme preferences.

## 8.3 Responsive Experience

Fully adaptive UI scaling smoothly across high-resolution desktop monitors, tablets, and smartphones.

---

# 9. Troubleshooting

## 9.1 Conversations Are Missing in Local Mode

**Possible causes:**
- Browser cache/storage was cleared.
- Private / Incognito window was closed.
- A different browser profile was used.

**Resolution:**
1. Check if you opened LexaChat in a different browser.
2. If you exported a backup previously, use the **Import** feature to restore your chats.

## 9.2 Cloud Conversations Are Not Synchronizing

**Possible causes:**
- Session expired.
- Network interruption.

**Resolution:**
1. Check internet connectivity.
2. Sign out and sign in again to refresh your authentication token.

## 9.3 OTP Verification Is Not Working

**Resolution:**
1. Check your spam and junk email folders.
2. Wait 60 seconds and click **Resend OTP**.
3. Ensure the email address was entered without typos.

## 9.4 AI Responses Are Not Generating

**Resolution:**
1. Verify network connection.
2. Refresh the browser page.
3. If error persists, retry with a slightly modified prompt.

## 9.5 Markdown or Code Is Not Displaying Correctly

**Resolution:**
1. Ensure the prompt asked for formatted output.
2. Refresh the page to reload the rendering pipeline.

---

# 10. Frequently Asked Questions

### Q1. Is LexaChat free to use?
Yes! Local Mode is completely free and requires no signup. Session Cloud Mode is available for users wanting cross-device sync.

### Q2. Do I need an account to use LexaChat?
No. Local Mode operates entirely in your browser without any account creation.

### Q3. Can I export my conversations?
Yes. You can export conversations as JSON files anytime from the settings menu.

### Q4. Does Local Mode mean offline AI inference?
No. Local Mode refers to conversation history storage. Prompts are processed online by the configured AI provider.

### Q5. Where is LexaChat available?
On the web at [https://lexachat.online](https://lexachat.online), as a Windows desktop application, and on the Microsoft Store.

### Q6. Is my data sold to third parties?
No. Your conversation data is never sold or used for unauthorized advertising.

---

# 11. Security Best Practices

- Use strong, unique passwords for Session Cloud Mode accounts.
- Never share email OTP verification codes with anyone.
- Avoid inputting production passwords, secret keys, or financial credentials.
- Periodically export your local conversation data.

---

# 12. Platform Availability

| Platform | Status | Distribution Channel |
|---|---|---|
| **Web Application** | Live & Available | [https://lexachat.online](https://lexachat.online) |
| **Windows Desktop** | Available | Installer Package (.exe / .appx) |
| **Microsoft Store** | Available | Official Store Listing |

---

# 13. Limitations and Important Notes

- AI models can make errors; verify important technical and legal facts.
- Code generated by AI should be tested and validated prior to deployment in production environments.
- Browser storage limitations apply to Local Mode based on your browser's quota.

---

# 14. Product Development and Future Direction

The FuncLexa team is actively expanding LexaChat with:
- Voice input and auditory responses.
- Specialized developer plugins and CLI extensions.
- Workspace sharing and collaborative team channels.
- Local model execution capabilities.

---

# 15. About FuncLexa

LexaChat is built by **Sultan Salauddin Ansari** as a flagship product in the **FuncLexa ecosystem**.

- **Product:** LexaChat
- **Ecosystem:** FuncLexa
- **Creator:** Sultan Salauddin Ansari
- **Official Website:** [https://lexachat.online](https://lexachat.online)

---

# 16. Documentation Disclaimer

This documentation represents product functionality for current releases of LexaChat. Features and architectural designs are subject to ongoing improvements and enhancements.
`;

// Sidebar sections matching rehypeSlug's exact IDs
const sidebarSections = [
  { id: '1-introduction', title: '1. Introduction', level: 1, icon: BookOpen },
  { id: '11-what-is-lexachat', title: '1.1 What is LexaChat?', level: 2 },
  { id: '12-product-vision', title: '1.2 Product Vision', level: 2 },
  { id: '13-who-is-lexachat-for', title: '1.3 Who is LexaChat for?', level: 2 },
  { id: '2-core-features', title: '2. Core Features', level: 1, icon: Layers },
  { id: '21-ai-powered-conversations', title: '2.1 AI Conversations', level: 2 },
  { id: '22-dual-mode-architecture', title: '2.2 Dual-Mode Architecture', level: 2 },
  { id: 'local-mode', title: 'Local Mode', level: 3 },
  { id: 'session-cloud-mode', title: 'Session Cloud Mode', level: 3 },
  { id: 'local-mode-vs-session-cloud-mode', title: 'Local vs Cloud Mode', level: 3 },
  { id: '3-getting-started', title: '3. Getting Started', level: 1, icon: Terminal },
  { id: '31-accessing-lexachat', title: '3.1 Accessing LexaChat', level: 2 },
  { id: '32-starting-your-first-conversation', title: '3.2 Starting First Chat', level: 2 },
  { id: '33-understanding-the-chat-interface', title: '3.3 Chat Interface', level: 2 },
  { id: '4-developer-productivity-features', title: '4. Developer Features', level: 1, icon: Code },
  { id: '41-coding-assistance', title: '4.1 Coding Assistance', level: 2 },
  { id: '42-debugging-assistance', title: '4.2 Debugging Assistance', level: 2 },
  { id: '43-markdown-rendering', title: '4.3 Markdown Rendering', level: 2 },
  { id: '44-code-rendering', title: '4.4 Code Rendering', level: 2 },
  { id: '45-response-regeneration', title: '4.5 Regeneration', level: 2 },
  { id: '46-prompt-editing', title: '4.6 Prompt Editing', level: 2 },
  { id: '47-attachments', title: '4.7 Attachments', level: 2 },
  { id: '5-account-management-and-authentication', title: '5. Account & Auth', level: 1, icon: Shield },
  { id: '51-account-registration', title: '5.1 Registration', level: 2 },
  { id: '52-otp-email-verification', title: '5.2 OTP Verification', level: 2 },
  { id: '53-jwt-authentication', title: '5.3 JWT Auth', level: 2 },
  { id: '54-session-management', title: '5.4 Session Management', level: 2 },
  { id: '6-privacy-and-data-management', title: '6. Privacy & Data', level: 1, icon: Shield },
  { id: '61-local-data-storage', title: '6.1 Local Storage', level: 2 },
  { id: '62-cloud-data-storage', title: '6.2 Cloud Storage', level: 2 },
  { id: '63-data-management', title: '6.3 Data Portability', level: 2 },
  { id: '64-privacy-considerations', title: '6.4 Privacy Notes', level: 2 },
  { id: '7-application-architecture', title: '7. Architecture', level: 1, icon: Cpu },
  { id: '71-architecture-overview', title: '7.1 Overview', level: 2 },
  { id: '72-technology-overview', title: '7.2 Technology Stack', level: 2 },
  { id: '73-frontend-architecture', title: '7.3 Frontend', level: 2 },
  { id: '74-backend-architecture', title: '7.4 Backend', level: 2 },
  { id: '75-database-architecture', title: '7.5 Database', level: 2 },
  { id: '8-interface-and-customization', title: '8. Customization', level: 1 },
  { id: '9-troubleshooting', title: '9. Troubleshooting', level: 1, icon: HelpCircle },
  { id: '10-frequently-asked-questions', title: '10. FAQ', level: 1, icon: HelpCircle },
  { id: '11-security-best-practices', title: '11. Security Best Practices', level: 1, icon: Shield },
  { id: '12-platform-availability', title: '12. Platforms', level: 1, icon: Smartphone },
  { id: '13-limitations-and-important-notes', title: '13. Limitations', level: 1 },
  { id: '14-product-development-and-future-direction', title: '14. Future Direction', level: 1 },
  { id: '15-about-funclexa', title: '15. About FuncLexa', level: 1 },
  { id: '16-documentation-disclaimer', title: '16. Disclaimer', level: 1 },
];

const DocsPage = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeId, setActiveId] = useState('1-introduction');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter sections by search query
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return sidebarSections;
    const query = searchQuery.toLowerCase();
    return sidebarSections.filter((section) =>
      section.title.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // Handle URL hash on mount or hash change
  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash) {
        const id = window.location.hash.replace('#', '');
        setTimeout(() => {
          const element = document.getElementById(id);
          if (element) {
            const yOffset = -90;
            const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
            window.scrollTo({ top: y, behavior: 'smooth' });
            setActiveId(id);
          }
        }, 150);
      } else {
        window.scrollTo(0, 0);
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Intersection Observer to highlight active heading in sidebar while scrolling
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '0px 0px -75% 0px' }
    );

    const headings = document.querySelectorAll('h1[id], h2[id], h3[id]');
    headings.forEach((heading) => observer.observe(heading));

    return () => headings.forEach((heading) => observer.unobserve(heading));
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -90;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setActiveId(id);
      window.history.replaceState(null, '', `#${id}`);
      setIsSidebarOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] font-sans selection:bg-cobalt-600/20 selection:text-cobalt-700">
      
      {/* Full-page warm aura background */}
      <div className="fixed inset-0 bg-warm-aura pointer-events-none z-0" />

      {/* Top Fixed Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-white/85 backdrop-blur-md border-b border-border shadow-xs">
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              to="/premium-test" 
              className="flex items-center gap-2 text-navy-800 hover:text-cobalt-600 transition-colors font-medium text-sm group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span>Back to Home</span>
            </Link>
            <div className="h-4 w-px bg-border hidden sm:block"></div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-navy-900 text-base tracking-tight">LexaChat</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-cobalt-50 text-cobalt-700 font-semibold border border-cobalt-100 hidden sm:inline-block">
                Documentation
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-xs text-navy-500 font-medium hidden md:inline">Part of the FuncLexa Ecosystem</span>
            <button 
              onClick={() => navigate('/chat')}
              className="px-4 py-2 bg-navy-900 text-white text-sm font-medium rounded-lg hover:bg-navy-800 shadow-sm transition-all"
            >
              Try Local Mode
            </button>
          </div>
        </div>
      </nav>

      {/* Main Layout Container */}
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-24 flex gap-10 relative z-10">
        
        {/* Mobile Sidebar Toggle Button */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="lg:hidden fixed bottom-6 right-6 z-50 p-3.5 bg-navy-900 text-white rounded-full shadow-lg"
          aria-label="Toggle navigation menu"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Left Sticky Sidebar */}
        <aside className={`w-80 flex-shrink-0 fixed lg:sticky top-24 h-[calc(100vh-8rem)] overflow-y-auto transition-transform duration-300 z-40 bg-white lg:bg-white/80 lg:backdrop-blur-sm rounded-2xl border border-border p-5 shadow-xs ${
          isSidebarOpen ? 'translate-x-0 shadow-xl' : '-translate-x-[120%] lg:translate-x-0'
        }`}>
          {/* Search Box in Sidebar */}
          <div className="mb-4 relative">
            <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter topics..."
              className="w-full pl-9 pr-3 py-2 bg-ivory-50 border border-border rounded-lg text-xs outline-none focus:border-cobalt-500 text-navy-900 placeholder:text-navy-400"
            />
          </div>

          <div className="mb-2">
            <p className="text-[11px] font-bold text-navy-400 uppercase tracking-wider px-2 mb-2">
              Topics & Navigation
            </p>
            <nav className="space-y-0.5">
              {filteredSections.map((section) => {
                const isSelected = activeId === section.id;
                return (
                  <button
                    key={section.id}
                    onClick={() => scrollToSection(section.id)}
                    className={`block w-full text-left text-xs py-1.5 transition-all rounded-md px-2.5 ${
                      isSelected 
                        ? 'bg-cobalt-50 text-cobalt-700 font-semibold border-l-2 border-cobalt-600' 
                        : 'text-navy-600 hover:text-navy-900 hover:bg-ivory-100 border-l-2 border-transparent'
                    } ${section.level === 1 ? 'mt-3 font-bold text-navy-900 text-[13px]' : ''} ${
                      section.level === 2 ? 'pl-4' : ''
                    } ${section.level === 3 ? 'pl-7 text-[11px] text-navy-500' : ''}`}
                  >
                    {section.title}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Mobile backdrop */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-xs z-30 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Main Documentation Content Area */}
        <main className="flex-1 min-w-0 max-w-4xl">
          <div className="bg-white rounded-2xl border border-border p-8 md:p-14 shadow-sm">
            
            {/* Header banner */}
            <div className="mb-10 pb-8 border-b border-border">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cobalt-600 mb-2">
                <span>FuncLexa Ecosystem</span>
                <span>•</span>
                <span>Official Documentation</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
                LexaChat Documentation
              </h1>
              <p className="mt-3 text-base text-navy-600 leading-relaxed max-w-2xl">
                Complete technical reference, architecture guide, operating modes, developer workflows, and privacy specifications.
              </p>
            </div>

            {/* Markdown Body */}
            <div className="prose prose-slate prose-lg max-w-none 
              prose-headings:text-navy-900 prose-headings:font-bold prose-headings:scroll-mt-24
              prose-h1:text-2xl sm:prose-h1:text-3xl prose-h1:mb-6 prose-h1:mt-12 prose-h1:tracking-tight prose-h1:border-b prose-h1:border-border prose-h1:pb-3
              prose-h2:text-xl sm:prose-h2:text-2xl prose-h2:mb-4 prose-h2:mt-10
              prose-h3:text-lg sm:prose-h3:text-xl prose-h3:mb-3 prose-h3:mt-8
              prose-p:text-navy-700 prose-p:leading-relaxed prose-p:mb-5 prose-p:text-[15px]
              prose-a:text-cobalt-600 prose-a:font-medium prose-a:no-underline hover:prose-a:underline
              prose-strong:text-navy-900 prose-strong:font-semibold
              prose-ul:list-disc prose-ul:pl-6 prose-ul:mb-6 prose-li:text-navy-700 prose-li:mb-2 prose-li:text-[15px]
              prose-ol:list-decimal prose-ol:pl-6 prose-ol:mb-6
              prose-table:w-full prose-table:text-sm prose-table:my-8 prose-table:border-collapse prose-table:rounded-lg prose-table:overflow-hidden prose-table:border prose-table:border-border
              prose-th:bg-ivory-100 prose-th:p-3.5 prose-th:text-left prose-th:font-semibold prose-th:text-navy-900 prose-th:border prose-th:border-border
              prose-td:p-3.5 prose-td:text-navy-700 prose-td:border prose-td:border-border
              prose-blockquote:border-l-4 prose-blockquote:border-cobalt-600 prose-blockquote:bg-ivory-50 prose-blockquote:p-4 prose-blockquote:my-6 prose-blockquote:rounded-r-lg prose-blockquote:text-navy-800
              prose-code:bg-ivory-100 prose-code:text-cobalt-700 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-code:font-mono prose-code:font-semibold
              prose-pre:bg-navy-900 prose-pre:text-white prose-pre:p-5 prose-pre:rounded-xl prose-pre:overflow-x-auto prose-pre:shadow-sm prose-pre:text-xs prose-pre:leading-relaxed
              prose-hr:my-10 prose-hr:border-border
            ">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[
                  rehypeSlug,
                  [rehypeAutolinkHeadings, { behavior: 'append', properties: { className: ['anchor-link'] } }]
                ]}
              >
                {documentationContent}
              </ReactMarkdown>
            </div>

            {/* Docs Footer */}
            <div className="mt-16 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-navy-500">
              <span>© 2026 FuncLexa Ecosystem · Built with purpose by Sultan Salauddin Ansari</span>
              <div className="flex gap-4">
                <button 
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
                  className="hover:text-navy-900 transition-colors font-medium cursor-pointer"
                >
                  Back to top ↑
                </button>
                <a 
                  href="https://lexachat.online" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="hover:text-navy-900 transition-colors"
                >
                  lexachat.online
                </a>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DocsPage;
