import { Bot, User } from 'lucide-react';
import { format } from 'date-fns';
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useState } from "react";

const Message = ({ message, isUser }) => {
  const time = format(new Date(message.timestamp), 'HH:mm');
   const copyToClipboard = (text) => {
  try {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
    } else {
      // Fallback for older / mobile browsers
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
  } catch (err) {
    console.error("Copy failed", err);
  }
};

//copy idhar hai
const [copied, setCopied] = useState(false);

const handleCopyMessage = () => {
  copyToClipboard(message.text);
  setCopied(true);
  setTimeout(() => setCopied(false), 1500);
};

  // USER MESSAGE (UNCHANGED)
  const formatBotMessage = (text) => {
  // If already has markdown code block, return as-is
  if (text.includes("```")) return text;

  // Heuristic: looks like JS / React code
  const looksLikeCode =
    text.includes("function ") ||
    text.includes("const ") ||
    text.includes("import ") ||
    text.includes("return (") ||
    text.includes("useState");

    //
   
  if (looksLikeCode) {
    return `\`\`\`jsx\n${text}\n\`\`\``;
  }

  return text;
};

  if (isUser) {
    return (
   <div className="flex w-full justify-end mb-4">
    <div
      className="
        max-w-[85%]
        sm:max-w-[70%]
        lg:max-w-[60%]
      "
    >



          <div className="flex items-center justify-end mb-1 md:mb-2 space-x-2">
            <span className="text-xs text-gray-500">{time}</span>
            <div className="flex items-center space-x-1 bg-electric-cyan/10 px-2 py-1 rounded-full">
              <User className="w-3 h-3 text-electric-cyan" />
              <span className="text-xs text-electric-cyan">You</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-electric-cyan/10 to-electric-cyan/5 rounded-lg md:rounded-xl rounded-tr-none p-2.5 md:p-3
 border border-electric-cyan/20">
          <p className="text-gray-100 text-sm md:text-base whitespace-pre-wrap break-words">
  {message.text}
</p>
          </div>
        </div>
      </div>
    );
  }

  // BOT MESSAGE (IMPROVED)
  return (
    <div className="flex w-full mb-4 md:mb-6">

     <div className="w-full sm:max-w-[85%]">


        <div className="flex items-center mb-1 md:mb-2 space-x-2">
          <div className="flex items-center space-x-1 bg-neon-purple/10 px-2 py-1 rounded-full">
            <Bot className="w-3 h-3 text-neon-purple" />
            <span className="text-xs text-neon-purple">LexaChat</span>
          </div>
          <span className="text-xs text-gray-500">{time}</span>
        </div>

     <div className="
  relative
  bg-card-bg/90
  backdrop-blur-sm
  rounded-xl
  rounded-tl-none
  px-4 pt-10 pb-4
  border border-white/10
  shadow-sm
">



          <div className="text-gray-200 text-[15px] md:text-[16px]
  leading-relaxed
  space-y-4
  break-words">
    <button
  onClick={handleCopyMessage}
  className="
    absolute top-3 right-3
    text-xs px-3 py-1.5
    rounded-md
    bg-black/40
    border border-electric-cyan/40
    text-electric-cyan
    hover:bg-black/60
    transition
  "
>
  {copied ? "✓ Copied" : "📋 Copy"}
</button>

            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{

                 h1: ({ children }) => (
      <h1 className="text-2xl font-bold mt-1 mb-4 text-electric-cyan">
        {children}
      </h1>
    ),

    h2: ({ children }) => (
      <h2 className="text-xl font-semibold mt-5 mb-3 text-electric-cyan">
        {children}
      </h2>
    ),

    h3: ({ children }) => (
      <h3 className="text-lg font-semibold mt-4 mb-2 text-electric-cyan/90">
        {children}
      </h3>
    ),

    

    ul: ({ children }) => (
      <ul className="list-disc ml-6 space-y-2 mb-5 text-gray-200">
        {children}
      </ul>
    ),

    ol: ({ children }) => (
      <ol className="list-decimal ml-6 space-y-2 mb-5 text-gray-200">
        {children}
      </ol>
    ),

    li: ({ children }) => (
      <li className="leading-relaxed">
        {children}
      </li>
    ),

    table: ({ children }) => (
      <div className="overflow-x-auto my-5 rounded-lg border border-white/10">
        <table className="w-full text-sm">
          {children}
        </table>
      </div>
    ),

    th: ({ children }) => (
      <th className="border border-white/10 px-3 py-2 bg-card-bg text-electric-cyan">
        {children}
      </th>
    ),

    td: ({ children }) => (
      <td className="border border-white/10 px-3 py-2">
        {children}
      </td>
    ),
                 p({ children }) {
      return (
        <p className="mb-4 leading-7 text-gray-200">
          {children}
        </p>
      );
    },
    blockquote({ children }) {
      return (
        <blockquote className="my-4 border-l-4 border-electric-cyan/50 pl-4 italic text-gray-300">
          {children}
        </blockquote>
      );
    },
    hr() {
      return <hr className="my-5 border-white/10" />;
    },
    strong({ children }) {
      return (
        <strong className="text-electric-cyan font-semibold">
          {children}
        </strong>
      );
    },
                code({ inline, className, children }) {
                  const match = /language-(\w+)/.exec(className || "");

                  // CODE BLOCK
                  if (!inline && match) {
  return (
    
   <div className="relative my-3 group rounded-lg border border-gray-700 w-full bg-[#0B1220]">


      {/* COPY BUTTON (NON-SCROLLABLE) */}
     <button
  onClick={() => copyToClipboard(String(children))}
  className="
    absolute top-3 right-3
    bg-black/50
    border border-electric-cyan/40
    text-electric-cyan
    text-xs px-3 py-1.5
    rounded-md
    hover:bg-black/70
    transition
  "
>
  <span className="font-semibold">ƒx</span>
  <span>📋 Copy</span>
</button>

      {/* CODE (SCROLLABLE ONLY HERE) */}
      <div className="px-3 py-2 text-[0.82rem] md:text-[0.9rem] overflow-x-auto">

        <SyntaxHighlighter
          style={{
            ...oneDark,
            'pre[class*="language-"]': {
              background: 'transparent',
              margin: 0,
            },
            'code[class*="language-"]': {
              background: 'transparent',
            },
          }}
          language={match[1]}
          PreTag="div"
          customStyle={{
            background: 'transparent',
            padding: 0,
          }}
        >
          {String(children).replace(/\n$/, "")}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}


                  // INLINE CODE
                  return (
                    <code className="bg-black/40 px-1 py-0.5 rounded text-sm text-electric-cyan">
                      {children}
                    </code>
                  );
                },
              }}
            >
             {formatBotMessage(message.text)}

            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Message;


