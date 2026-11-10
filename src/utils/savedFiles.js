import { safeLocalStorageGet, safeLocalStorageSet } from './safeStorage';

const SAVED_FILES_KEY = 'lexachat-saved-files';

const DEFAULT_FILES = [
  { 
    id: 1, 
    name: 'code_snippet.js', 
    size: '2 KB', 
    date: 'Oct 12, 2026', 
    type: 'application/javascript',
    content: '// Sample saved code snippet\nconsole.log("Hello from LexaChat");' 
  },
  { 
    id: 2, 
    name: 'architecture.png', 
    size: '1.4 MB', 
    date: 'Oct 10, 2026', 
    type: 'image/png',
    content: '' 
  }
];

export const getSavedFiles = () => {
  try {
    const raw = safeLocalStorageGet(SAVED_FILES_KEY);
    if (!raw) {
      safeLocalStorageSet(SAVED_FILES_KEY, JSON.stringify(DEFAULT_FILES));
      return DEFAULT_FILES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_FILES;
  } catch {
    return DEFAULT_FILES;
  }
};

export const saveFileToStorage = ({ name, content = '', size, type = 'text/plain' }) => {
  const current = getSavedFiles();
  const calculatedSize = size || `${Math.max(1, Math.round((content.length || 100) / 1024))} KB`;
  
  // Extension check or fallback
  let fileName = (name || '').trim();
  if (!fileName) {
    fileName = `saved_file_${Date.now()}.txt`;
  }

  const newFile = {
    id: Date.now(),
    name: fileName,
    size: calculatedSize,
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    type,
    content
  };

  const updated = [newFile, ...current];
  safeLocalStorageSet(SAVED_FILES_KEY, JSON.stringify(updated));

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('savedFilesUpdated', { detail: newFile }));
  }

  return newFile;
};

export const removeFileFromStorage = (id) => {
  const current = getSavedFiles();
  const updated = current.filter(f => f.id !== id);
  safeLocalStorageSet(SAVED_FILES_KEY, JSON.stringify(updated));

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('savedFilesUpdated', { detail: { id, removed: true } }));
  }

  return updated;
};

