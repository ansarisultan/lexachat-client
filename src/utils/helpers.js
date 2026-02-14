/* ================================
   Custom Q&A – FuncLexa Knowledge
   ================================ */

// Text normalizer (VERY IMPORTANT)
const normalize = (text = "") =>
  text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Custom Question–Answer Database
const CUSTOM_QA = [
  // 🔥 HIGHEST PRIORITY (single-word triggers)
  {
    keywords: ["salman", "salman khan", "bhaijaan"],
    answer:
      "Salman Khan is a popular Indian Bollywood actor, producer, and television host. He is Sultan Salauddin Ansari’s favourite actor and is known for blockbuster films like Dabangg, Bajrangi Bhaijaan, Tiger Zinda Hai, and Sultan."
  },
  {
    keywords: ["sultan", "sultan ansari", "sultan salauddin ansari"],
    answer:
      "Sultan Salauddin Ansari is a computer science student, developer, and the creator of the FuncLexa platform."
  },
  {
    keywords: ["funclexa"],
    answer:
      "FuncLexa is an AI-first learning and productivity platform built by Sultan Salauddin Ansari."
  },

  // 🔹 Core platform info
  {
    keywords: ["lexachat"],
    answer:
      "LexaChat is an AI chat assistant inside the FuncLexa ecosystem focused on clean answers, productivity, and learning."
  },
  {
    keywords: ["flexa"],
    answer:
      "Flexa is the AI assistant concept that powers intelligent features inside the FuncLexa ecosystem."
  },

  // 🔹 Ownership & creation
  {
    keywords: ["who built funclexa", "creator of funclexa", "made funclexa"],
    answer:
      "FuncLexa was built by Sultan Salauddin Ansari as a flagship AI-first developer platform."
  },
  {
    keywords: ["who built lexachat", "creator of lexachat"],
    answer:
      "LexaChat was developed by Sultan Salauddin Ansari as part of the FuncLexa platform."
  },

  // 🔹 Education & background
  {
    keywords: ["college of sultan", "presidency university"],
    answer:
      "Sultan Salauddin Ansari studies Computer Science at Presidency University, Bengaluru."
  },
  {
    keywords: ["sultan skills", "technical skills"],
    answer:
      "Sultan’s skills include React, MERN stack, Tailwind CSS, Python, Java, AI, and cybersecurity."
  },
  {
    keywords: ["sultan certifications"],
    answer:
      "Sultan holds more than 20 certifications from Google, Microsoft, Oracle, IBM, and other platforms."
  },
  {
    keywords: ["oracle certification", "oracle cloud exam"],
    answer:
      "Sultan passed the Oracle Cloud Infrastructure Foundations Associate exam with a 90 percent score."
  },

  // 🔹 Projects & work ethic
  {
    keywords: ["funclexa web chat", "real time chat"],
    answer:
      "FuncLexa Web Chat is a real-time chat application built using MERN stack and Socket.IO."
  },
  {
    keywords: ["work ethic", "hardworking"],
    answer:
      "Sultan is known for extreme focus, persistence, and the ability to work for long hours while solving complex problems."
  },

  // 🔹 Privacy & usage
  {
    keywords: ["are chats saved", "chat storage", "privacy"],
    answer:
      "Chats are saved locally in your browser. FuncLexa respects user privacy and does not store chats on a server."
  },
  {
    keywords: ["is funclexa free", "pricing"],
    answer:
      "FuncLexa is currently free to use and focused on learning and experimentation."
  },
  {
    keywords: ["login required", "signup"],
    answer:
      "No login or signup is required to use FuncLexa."
  },

  // 🔹 Vision & goals
  {
    keywords: ["vision of funclexa", "goal of funclexa"],
    answer:
      "The vision of FuncLexa is to build a powerful AI-driven learning and productivity platform for students and developers."
  }
];

// Matcher function
const getCustomAnswer = (message) => {
  const normalized = normalize(message);

  for (const qa of CUSTOM_QA) {
    for (const keyword of qa.keywords) {
      const k = normalize(keyword);

      if (
        normalized === k ||
        normalized.includes(k) ||
        k.includes(normalized)
      ) {
        return qa.answer;
      }
    }
  }

  return null;
};

// Export if needed
export { getCustomAnswer };
