import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  BookOpen, 
  ChevronRight, 
  Menu, 
  X, 
  Search,
  Info,
  Shield,
  Code,
  Layers,
  FileText
} from 'lucide-react';

const documentationContent = `
# LexaChat
## Official Product Documentation

**An AI-powered conversational assistant and developer productivity platform**

Built by **Sultan Salauddin Ansari**  
Part of the **FuncLexa ecosystem**  
Website: https://lexachat.online

**Product:** LexaChat  
**Category:** AI Assistant · Developer Productivity · Conversational AI  
**Platforms:** Web Application · Windows Desktop Application (also available on the Microsoft Store)

---

# 1. Introduction

## 1.1 What is LexaChat?

LexaChat is an AI-powered conversational assistant and developer productivity platform designed to make intelligent conversations, technical problem-solving, and everyday productivity more accessible.

Developed by Sultan Salauddin Ansari under the FuncLexa ecosystem, LexaChat combines an interactive AI chat experience with flexible data management, privacy-conscious workflows, and developer-oriented capabilities.

Unlike a conventional chat interface, LexaChat provides two distinct operating modes:

- **Local Mode:** Manage conversations using browser-based storage, with support for importing and exporting chat data.
- **Session Cloud Mode:** Authenticate through a user account and synchronize conversations with cloud storage.

LexaChat is designed for developers, students, professionals, and individuals who need an accessible AI workspace for learning, coding, debugging, research, and general problem-solving.

## 1.2 Product Vision

The vision behind LexaChat is to create a unified AI workspace that balances accessibility, productivity, and user control.

Its core principles are:

- **Flexibility:** Choose how conversations are managed.
- **Privacy-conscious design:** Provide local conversation storage as an alternative to cloud synchronization.
- **Productivity:** Support technical and non-technical workflows.
- **Accessibility:** Offer a consistent conversational experience across supported platforms.
- **Developer experience:** Make coding, debugging, and technical exploration easier.

## 1.3 Who is LexaChat for?

LexaChat is designed for:

| Audience | Use cases |
|---|---|
| Developers | Coding assistance, debugging, code explanations |
| Students | Learning, concept explanations, academic assistance |
| Professionals | Writing, research, brainstorming |
| Technical teams | Problem-solving and technical discussions |
| General users | Everyday questions and intelligent conversations |

---

# 2. Core Features

## 2.1 AI-Powered Conversations

LexaChat provides an interactive conversational interface for communicating with AI.

Users can:
- Ask questions and receive contextual responses.
- Continue existing conversations.
- Generate explanations for complex topics.
- Brainstorm ideas and explore solutions.
- Use AI for technical and general-purpose assistance.
- Regenerate responses when alternative answers are needed.

## 2.2 Dual-Mode Architecture

One of LexaChat's primary features is its dual-mode architecture.

Users can choose between browser-based conversation management and authenticated cloud synchronization.

### Local Mode

Local Mode is designed for users who prefer managing their conversation history directly within their browser.

**How it works:**

1. Open LexaChat.
2. Select Local Mode.
3. Start a conversation.
4. Conversation history is stored in browser localStorage.
5. Manage your conversations without requiring an authenticated LexaChat account.

**Features:**
- Browser-based conversation storage.
- No LexaChat account required for local chat management.
- Conversation history persistence within the browser.
- Export conversation data.
- Import previously exported conversations.
- Independent local conversation management.

**Important considerations:**

Local Mode stores conversation history in the browser. Clearing browser data, changing browsers, or using another device can make locally stored conversations unavailable.

Export important conversations periodically to maintain your own backup.

Local conversation storage does not automatically mean AI inference happens entirely on your device. AI requests may still be processed by the configured AI service.

### Session Cloud Mode

Session Cloud Mode provides authenticated access to cloud-synchronized conversations.

It is intended for users who want their conversation history associated with an account rather than relying exclusively on browser storage.

**How it works:**

1. Register or access your existing account.
2. Complete email verification using the OTP authentication process.
3. Authenticate through the account session.
4. Start conversations in Session Cloud Mode.
5. Conversation data is synchronized with the configured backend and MongoDB storage.

**Features:**
- JWT-based authentication.
- OTP-based email verification.
- Authenticated user sessions.
- MongoDB-backed conversation synchronization.
- Account-associated conversation management.
- Access to cloud-backed conversations through supported sessions.

### Local Mode vs Session Cloud Mode

| Capability | Local Mode | Session Cloud Mode |
|---|---|---|
| Account required | No | Yes |
| Chat storage | Browser localStorage | MongoDB |
| JWT authentication | Not required for local chat management | Yes |
| Email OTP verification | Not required | Yes |
| Cloud synchronization | No | Yes |
| Import/export | Supported | Depends on available controls |
| Browser dependency | Yes | Reduced for synchronized history |

**Choosing the right mode**

Choose Local Mode when you prefer browser-based storage and independent conversation management.

Choose Session Cloud Mode when you need authenticated account access and synchronized conversation history.

---

# 3. Getting Started

## 3.1 Accessing LexaChat

LexaChat is available through its official web application:

https://lexachat.online

Users can also access LexaChat as a Windows desktop assistant, available on the Microsoft Store.

## 3.2 Starting Your First Conversation

Follow these steps:

1. Open the LexaChat application.
2. Choose your preferred operating mode.
3. If using Session Cloud Mode, sign in or complete account registration.
4. Navigate to the chat interface.
5. Enter your message in the conversation composer.
6. Submit your message.
7. Review the AI-generated response.

You can continue the conversation by submitting follow-up questions.

## 3.3 Understanding the Chat Interface

The LexaChat interface is designed around a conversational workspace.

Its primary interface elements include:

- **Sidebar:** Navigate and manage conversations.
- **New Chat:** Start a fresh conversation.
- **Conversation Area:** View messages and AI responses.
- **Message Composer:** Enter and submit prompts.
- **Response Controls:** Access available response actions, including regeneration.
- **Settings:** Access application preferences and available configurations.
- **Theme Controls:** Customize the interface appearance where supported.

---

# 4. Developer Productivity Features

LexaChat is designed to support developers throughout their everyday development workflows.

## 4.1 Coding Assistance

Developers can use LexaChat to:

- Generate code examples.
- Understand programming concepts.
- Explore different implementation approaches.
- Explain existing code.
- Convert logic between supported programming languages.
- Understand frameworks, libraries, and development tools.

Example prompt:

"Explain how React useEffect works, with a practical example."

## 4.2 Debugging Assistance

LexaChat can assist with identifying and understanding programming errors.

Users can provide:
- Error messages.
- Relevant code snippets.
- Stack traces.
- Expected application behaviour.
- Actual application behaviour.

Example prompt:

"My React application renders a blank page after adding React Router. Help me identify possible causes."

The quality of debugging suggestions depends on the information supplied and the AI model's capabilities.

## 4.3 Markdown Rendering

LexaChat supports formatted conversational responses through Markdown rendering.

Supported formatting may include:

- Headings.
- Bold and italic text.
- Ordered and unordered lists.
- Tables.
- Blockquotes.
- Inline code.
- Fenced code blocks.

This helps make technical explanations and longer responses easier to understand.

## 4.4 Code Rendering

Code blocks provide a structured way to display programming examples.

Developers can use them to review generated code, understand syntax, and work with technical explanations.

## 4.5 Response Regeneration

Response regeneration allows users to request an alternative response to a previous prompt.

This is useful when:
- The initial response is unclear.
- A different explanation is needed.
- An alternative coding solution is preferred.
- The user wants to explore another approach.

Regenerated responses may differ from the original output.

## 4.6 Prompt Editing

Prompt editing allows users to refine their instructions and improve the context supplied to the AI.

For better results, users should provide:

- A clear objective.
- Relevant technical context.
- Programming language or framework.
- Expected output.
- Relevant error messages when debugging.

Example:

Instead of:

"Fix my code."

Use:

"Review this Express.js authentication middleware. Identify the issue causing JWT verification to fail and suggest a corrected implementation."

## 4.7 Attachments

Where supported by the application, users can provide attachments to supply additional context to conversations.

Supported file types and processing capabilities depend on the active application implementation.

Users should avoid submitting confidential files or credentials.

---

# 5. Account Management and Authentication

## 5.1 Account Registration

Session Cloud Mode requires an authenticated user account.

The registration workflow uses email-based verification.

General workflow:

1. Open the account registration interface.
2. Provide the requested registration information.
3. Complete the OTP-based email verification.
4. Continue to the authenticated application session.

## 5.2 OTP Email Verification

One-Time Password (OTP) verification provides an additional verification step during the account authentication process.

The user receives a verification code through the configured email delivery system.

The OTP must be entered within its validity period.

If verification fails, users should request a new code when the option is available.

## 5.3 JWT Authentication

LexaChat uses JSON Web Tokens (JWT) for authenticated Session Cloud Mode access.

JWT-based authentication supports:
- Identifying authenticated sessions.
- Authorizing protected application requests.
- Managing access to account-associated resources.
- Maintaining authenticated application workflows.

Authentication failures may occur when a session expires or its token becomes invalid.

Users should sign in again when prompted.

## 5.4 Session Management

Session management helps maintain authenticated access to the application.

Users should:
- Sign out when using shared devices.
- Avoid sharing account credentials.
- Keep their email account secure.
- Avoid storing authentication tokens in publicly accessible locations.

---

# 6. Privacy and Data Management

Privacy and user control are important considerations in LexaChat's architecture.

## 6.1 Local Data Storage

In Local Mode, conversation history is stored using browser localStorage.

This means local conversation history is associated with the browser and its storage environment.

Important points:

- Local conversations are not automatically synchronized with MongoDB.
- Browser storage is subject to browser data-management policies.
- Clearing site data may remove local conversations.
- Users should export important conversations for backup.

## 6.2 Cloud Data Storage

In Session Cloud Mode, conversations are synchronized through the application's authenticated backend and MongoDB storage.

Cloud storage enables account-associated conversation management.

The availability of synchronized conversations depends on backend availability, account authentication, and successful synchronization.

## 6.3 Data Management

LexaChat provides local conversation import/export controls.

These controls allow users to maintain portable copies of their conversation data.

**Recommended practices:**

- Export important conversations periodically.
- Store backups in a secure location.
- Do not share exported conversation files publicly.
- Review imported data before relying on it.
- Avoid importing files from untrusted sources.

## 6.4 Privacy Considerations

Users should understand the distinction between conversation storage and AI processing.

Local Mode concerns where conversation history is stored. It does not, by itself, establish that messages are processed entirely offline.

Depending on the configured AI service, submitted prompts may be transmitted to an external AI processing provider.

Users should not submit passwords, private API keys, financial credentials, or sensitive personal information.

---

# 7. Application Architecture

## 7.1 Architecture Overview

LexaChat follows a dual-mode application architecture.

The architecture separates browser-based conversation management from authenticated cloud-backed workflows.

### Local Mode Architecture

Browser Application → Local Conversation Management → Browser localStorage

### Session Cloud Mode Architecture

User Interface → Authentication Layer → Backend API → MongoDB

AI response generation operates through the configured AI service.

## 7.2 Technology Overview

The application uses the following technologies and architectural components:

| Component | Technology |
|---|---|
| Frontend | React |
| Frontend build tooling | Vite |
| Styling | Tailwind CSS |
| Backend | Node.js |
| Backend framework | Express.js |
| Database | MongoDB |
| Authentication | JWT |
| Email verification | OTP-based verification |
| Local persistence | Browser localStorage |
| AI integration | Configured AI service |

## 7.3 Frontend Architecture

The frontend provides the conversational interface and application interactions.

Its responsibilities include:
- Rendering conversations.
- Managing chat interface state.
- Handling user prompts.
- Displaying AI responses.
- Rendering Markdown and code.
- Managing Local Mode data.
- Communicating with backend services in Session Cloud Mode.

## 7.4 Backend Architecture

The backend supports authenticated cloud workflows.

Its responsibilities include:
- Processing application API requests.
- Managing account authentication.
- Supporting JWT-based authorization.
- Handling email verification workflows.
- Synchronizing conversation data.
- Interacting with MongoDB.

## 7.5 Database Architecture

MongoDB provides persistent cloud storage for Session Cloud Mode.

The application uses database-backed storage to maintain account-associated information and conversations.

The exact database schema and collection structure are implementation-specific.

---

# 8. Interface and Customization

## 8.1 User Interface

LexaChat aims to provide a consistent and accessible conversational workspace.

The interface focuses on:
- Clear conversation hierarchy.
- Readable message formatting.
- Structured navigation.
- Accessible interaction controls.
- Responsive layouts.

## 8.2 Themes

LexaChat supports interface customization through available theme settings.

Theme availability and appearance may vary by application version.

## 8.3 Responsive Experience

The web application is designed to support different screen sizes.

The interface should adapt its layout to desktop and supported mobile environments.

---

# 9. Troubleshooting

## 9.1 Conversations Are Missing in Local Mode

**Possible causes:**
- Browser site data was cleared.
- A different browser or browser profile is being used.
- Local storage was removed.
- The conversation was not successfully saved.

**Recommended actions:**
1. Check the original browser and profile.
2. Verify that site storage is enabled.
3. Check whether a previously exported backup exists.
4. Import the backup if available.

## 9.2 Cloud Conversations Are Not Synchronizing

**Possible causes:**
- Network connectivity problems.
- Expired authentication session.
- Backend service unavailability.
- Database synchronization failure.

**Recommended actions:**
1. Check your internet connection.
2. Verify that you are signed in.
3. Refresh the application.
4. Sign in again if required.
5. Retry the operation.

## 9.3 OTP Verification Is Not Working

**Recommended actions:**
1. Verify that the entered email address is correct.
2. Check your spam or junk folder.
3. Wait briefly before requesting another OTP.
4. Ensure the verification code has not expired.
5. Retry the registration or verification process.

## 9.4 AI Responses Are Not Generating

**Possible causes:**
- Network connectivity problems.
- AI service unavailability.
- Invalid service configuration.
- Request limits or model availability issues.

**Recommended actions:**
1. Verify your internet connection.
2. Retry the prompt.
3. Check whether the issue affects multiple conversations.
4. Retry later if the AI service is unavailable.

## 9.5 Markdown or Code Is Not Displaying Correctly

**Recommended actions:**
1. Refresh the application.
2. Check whether the response contains valid Markdown.
3. Retry the response if formatting is incomplete.
4. Ensure the application is running a supported version.

---

# 10. Frequently Asked Questions

### Q1. What is LexaChat?

LexaChat is an AI-powered conversational assistant and developer productivity platform developed under the FuncLexa ecosystem.

### Q2. Do I need an account to use LexaChat?

No. Local Mode supports browser-based conversation management without requiring an account. Session Cloud Mode requires account authentication.

### Q3. What is the difference between Local Mode and Session Cloud Mode?

Local Mode stores conversation history in browser localStorage. Session Cloud Mode uses JWT-authenticated sessions and MongoDB synchronization.

### Q4. Are Local Mode conversations synchronized automatically?

No. Local Mode conversations remain browser-based and are not automatically synchronized with cloud storage.

### Q5. Can I export my conversations?

Yes. Local Mode provides conversation export and import controls.

### Q6. Does Local Mode mean completely offline AI?

Not necessarily. Local Mode describes conversation storage and management. AI response generation may still require an internet connection and an external AI service.

### Q7. Is LexaChat useful for developers?

Yes. It supports coding assistance, debugging, technical explanations, prompt editing, response regeneration, and Markdown/code rendering.

### Q8. Does LexaChat support account verification?

Yes. Session Cloud Mode includes OTP-based email verification and JWT authentication.

### Q9. Where is LexaChat available?

LexaChat is accessible through its web application and is also available as a Windows desktop assistant on the Microsoft Store.

### Q10. Can I use LexaChat for learning?

Yes. Users can explore programming concepts, ask technical questions, understand code, and use conversational AI for learning.

### Q11. Are my conversations completely private?

Privacy depends on the operating mode and the services involved. Local Mode stores conversation history in browser storage, while Session Cloud Mode synchronizes data with the backend. AI processing may involve the configured AI provider.

### Q12. Can I use LexaChat on multiple devices?

Session Cloud Mode is designed for account-associated synchronization. Local Mode conversations are tied to the browser storage where they were created.

---

# 11. Security Best Practices

Users are encouraged to follow these recommendations:

- Use a secure and unique account password where applicable.
- Keep their email account protected.
- Never share OTP verification codes.
- Avoid exposing authentication tokens.
- Sign out from shared devices.
- Keep exported conversation backups secure.
- Avoid submitting confidential information to AI conversations.
- Use trusted devices and updated browsers.

LexaChat's authentication and storage architecture should not be interpreted as a guarantee of absolute security. Security also depends on deployment configuration, infrastructure, external services, and user practices.

---

# 12. Platform Availability

LexaChat is available through multiple access points.

| Platform | Availability |
|---|---|
| Web Application | Available |
| Windows Desktop Application | Available |
| Microsoft Store | Available |

**Official web application:**  
https://lexachat.online

The desktop application extends LexaChat's availability beyond the browser while maintaining its identity as part of the FuncLexa ecosystem.

---

# 13. Limitations and Important Notes

To use LexaChat effectively, users should understand the following:

1. AI-generated responses may contain inaccurate information.
2. AI output should be reviewed before using it in production code or critical decisions.
3. Local Mode depends on browser storage availability.
4. Local conversation history is not automatically synchronized with cloud storage.
5. Session Cloud Mode requires working authentication and backend services.
6. AI response generation may depend on external AI providers and network connectivity.
7. Features and interface availability may vary between application versions.

LexaChat is intended as a productivity and assistance tool. It does not replace professional judgment, independent verification, or appropriate security review.

---

# 14. Product Development and Future Direction

LexaChat is part of the continuously evolving FuncLexa ecosystem.

Its broader product direction focuses on improving the AI workspace experience through:

- Enhanced conversational workflows.
- Better developer productivity tools.
- Improved conversation management.
- Refined user interface and accessibility.
- Expanded customization.
- More flexible data management.
- Continued improvements to cloud synchronization.
- Cross-platform experience enhancements.

Future capabilities will depend on development priorities and implementation readiness.

---

# 15. About FuncLexa

FuncLexa is the broader product ecosystem under which LexaChat is developed.

Its vision is to build practical software products that combine modern web technologies, intelligent tools, and productivity-focused experiences.

LexaChat represents the AI conversational assistant within this ecosystem.

**Product:** LexaChat  
**Ecosystem:** FuncLexa  
**Creator:** Sultan Salauddin Ansari  
**Official Website:** https://lexachat.online

---

# 16. Documentation Disclaimer

This documentation describes LexaChat's intended product functionality and the architecture outlined in its product information.

Specific capabilities, authentication workflows, storage behaviour, supported file types, and platform features may change as the application evolves.

Technical implementation details should be verified against the current application version.

All product names and associated branding belong to their respective owners.

---

**LexaChat — Your intelligent workspace for conversations, development, and productivity.**

*Built with purpose. Designed for productivity. Part of FuncLexa.*
`;

const sections = [
  { id: 'intro', title: '1. Introduction', icon: Info },
  { id: 'features', title: '2. Core Features', icon: Layers },
  { id: 'getting-started', title: '3. Getting Started', icon: BookOpen },
  { id: 'developer', title: '4. Developer Features', icon: Code },
  { id: 'account', title: '5. Account Management', icon: Shield },
  { id: 'privacy', title: '6. Privacy', icon: Shield },
  { id: 'architecture', title: '7. Architecture', icon: Code },
  { id: 'interface', title: '8. Interface', icon: FileText },
  { id: 'troubleshooting', title: '9. Troubleshooting', icon: Info },
  { id: 'faq', title: '10. FAQ', icon: BookOpen },
  { id: 'security', title: '11. Security', icon: Shield },
  { id: 'platforms', title: '12. Platforms', icon: Layers },
  { id: 'limits', title: '13. Limitations', icon: Info },
  { id: 'future', title: '14. Future', icon: Info },
  { id: 'about', title: '15. About', icon: Info },
];

const PremiumDocumentation = () => {
  const [activeSection, setActiveSection] = useState('intro');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -100; // Offset for fixed navbar
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setActiveSection(id);
      setIsSidebarOpen(false);
    }
  };

  return (
    <section id="docs" className="min-h-screen bg-[#FAF9F6] font-sans selection:bg-cobalt-600/20 selection:text-cobalt-700 relative">
      
      {/* Warm Aura Background (fixed) */}
      <div className="fixed inset-0 bg-warm-aura pointer-events-none z-0" />
      
      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex gap-8 relative z-10">
        
        {/* Mobile Sidebar Toggle */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="lg:hidden fixed bottom-6 right-6 z-50 p-4 bg-navy-900 text-white rounded-full shadow-float"
        >
          {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {/* Sidebar Navigation */}
        <aside className={`w-64 flex-shrink-0 fixed lg:sticky top-24 h-[calc(100vh-8rem)] overflow-y-auto bg-white rounded-2xl border border-border p-6 shadow-sm transition-transform duration-300 z-40 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}>
          <div className="flex items-center gap-2 mb-8">
            <BookOpen className="w-5 h-5 text-cobalt-600" />
            <h2 className="font-bold text-navy-900">Documentation</h2>
          </div>
          <nav className="space-y-1">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => scrollToSection(section.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                  activeSection === section.id
                    ? 'bg-ivory-100 text-navy-900 font-medium'
                    : 'text-navy-500 hover:text-navy-900 hover:bg-ivory-50'
                }`}
              >
                <section.icon className={`w-4 h-4 ${activeSection === section.id ? 'text-cobalt-600' : 'text-navy-400'}`} />
                {section.title}
              </button>
            ))}
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 bg-white rounded-2xl border border-border p-8 md:p-12 shadow-sm">
          
          {/* Table of Contents Header */}
          <div className="mb-12 pb-8 border-b border-border">
            <h1 className="text-4xl font-bold text-navy-900 mb-4">Official Product Documentation</h1>
            <p className="text-navy-500">Complete guide to the LexaChat platform and FuncLexa ecosystem.</p>
          </div>

          {/* Render Markdown Content with IDs for scroll targets */}
          <div className="prose prose-slate max-w-none 
            prose-headings:text-navy-900 prose-headings:font-semibold 
            prose-h1:text-3xl prose-h1:mb-6 prose-h1:mt-12 
            prose-h2:text-2xl prose-h2:mb-4 prose-h2:mt-8 
            prose-h3:text-xl prose-h3:mb-3 prose-h3:mt-6 
            prose-p:text-navy-600 prose-p:leading-relaxed prose-p:mb-4 
            prose-a:text-cobalt-600 prose-a:font-medium prose-a:no-underline hover:prose-a:underline 
            prose-strong:text-navy-900 
            prose-ul:list-disc prose-ul:pl-5 prose-ul:mb-4 prose-li:text-navy-600 prose-li:mb-1 
            prose-ol:list-decimal prose-ol:pl-5 prose-ol:mb-4 
            prose-table:w-full prose-table:text-sm prose-table:my-6 
            prose-th:bg-ivory-50 prose-th:p-3 prose-th:text-left prose-th:font-semibold prose-th:text-navy-900 prose-th:border prose-th:border-border 
            prose-td:p-3 prose-td:text-navy-600 prose-td:border prose-td:border-border 
            prose-blockquote:border-l-4 prose-blockquote:border-cobalt-200 prose-blockquote:bg-ivory-50 prose-blockquote:p-4 prose-blockquote:italic 
            prose-code:bg-ivory-100 prose-code:text-cobalt-700 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono 
            prose-pre:bg-navy-900 prose-pre:text-white prose-pre:p-4 prose-pre:rounded-xl prose-pre:overflow-x-auto
          ">
            
            {/* Manual section wrappers to enable sidebar scrolling */}
            <div id="intro" className="scroll-mt-24">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{documentationContent.split('# 2. Core Features')[0]}</ReactMarkdown>
            </div>
            
            <div id="features" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 2. Core Features' + documentationContent.split('# 2. Core Features')[1].split('# 3. Getting Started')[0]}</ReactMarkdown>
            </div>

            <div id="getting-started" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 3. Getting Started' + documentationContent.split('# 3. Getting Started')[1].split('# 4. Developer Productivity Features')[0]}</ReactMarkdown>
            </div>

            <div id="developer" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 4. Developer Productivity Features' + documentationContent.split('# 4. Developer Productivity Features')[1].split('# 5. Account Management and Authentication')[0]}</ReactMarkdown>
            </div>

            <div id="account" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 5. Account Management and Authentication' + documentationContent.split('# 5. Account Management and Authentication')[1].split('# 6. Privacy and Data Management')[0]}</ReactMarkdown>
            </div>

            <div id="privacy" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 6. Privacy and Data Management' + documentationContent.split('# 6. Privacy and Data Management')[1].split('# 7. Application Architecture')[0]}</ReactMarkdown>
            </div>

            <div id="architecture" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 7. Application Architecture' + documentationContent.split('# 7. Application Architecture')[1].split('# 8. Interface and Customization')[0]}</ReactMarkdown>
            </div>

            <div id="interface" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 8. Interface and Customization' + documentationContent.split('# 8. Interface and Customization')[1].split('# 9. Troubleshooting')[0]}</ReactMarkdown>
            </div>

            <div id="troubleshooting" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 9. Troubleshooting' + documentationContent.split('# 9. Troubleshooting')[1].split('# 10. Frequently Asked Questions')[0]}</ReactMarkdown>
            </div>

            <div id="faq" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 10. Frequently Asked Questions' + documentationContent.split('# 10. Frequently Asked Questions')[1].split('# 11. Security Best Practices')[0]}</ReactMarkdown>
            </div>

            <div id="security" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 11. Security Best Practices' + documentationContent.split('# 11. Security Best Practices')[1].split('# 12. Platform Availability')[0]}</ReactMarkdown>
            </div>

            <div id="platforms" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 12. Platform Availability' + documentationContent.split('# 12. Platform Availability')[1].split('# 13. Limitations and Important Notes')[0]}</ReactMarkdown>
            </div>

            <div id="limits" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 13. Limitations and Important Notes' + documentationContent.split('# 13. Limitations and Important Notes')[1].split('# 14. Product Development and Future Direction')[0]}</ReactMarkdown>
            </div>

            <div id="future" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 14. Product Development and Future Direction' + documentationContent.split('# 14. Product Development and Future Direction')[1].split('# 15. About FuncLexa')[0]}</ReactMarkdown>
            </div>

            <div id="about" className="scroll-mt-24">
               <ReactMarkdown remarkPlugins={[remarkGfm]}>{'# 15. About FuncLexa' + documentationContent.split('# 15. About FuncLexa')[1]}</ReactMarkdown>
            </div>

          </div>

          {/* Footer within docs */}
          <div className="mt-16 pt-8 border-t border-border text-center">
            <p className="text-navy-500 text-sm">
              LexaChat — Your intelligent workspace for conversations, development, and productivity. <br />
              Built with purpose. Designed for productivity. Part of FuncLexa.
            </p>
          </div>

        </main>
      </div>
    </section>
  );
};

export default PremiumDocumentation;

