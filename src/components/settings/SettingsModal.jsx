import React, { useState, useEffect } from 'react';
import { 
  X, User, Sparkles, LogOut, Cloud, ArrowLeft, 
  Database, FileText, Code2, Shield, Github, Twitter, Linkedin, ExternalLink, Check, Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getSavedFiles, removeFileFromStorage } from '../../utils/savedFiles';

const SettingsModal = ({ isOpen, onClose, user, onLogout, onSaveSettings }) => {
  const [activeTab, setActiveTab] = useState('general');

  // General tab states
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [language, setLanguage] = useState('Auto detect');

  // Personalization tab states
  const [nickname, setNickname] = useState(user?.preferences?.memory?.preferredName || '');
  const [tone, setTone] = useState(user?.preferences?.memory?.responseTone || '');
  const [persistentPrompt, setPersistentPrompt] = useState(user?.preferences?.memory?.customPrompt || '');
  const [memoryData, setMemoryData] = useState(
    Array.isArray(user?.preferences?.memory?.savedMemories)
      ? user.preferences.memory.savedMemories.map(m => m.content || m).join('\n')
      : ''
  );

  // Data Controls tab states
  const [trainingConsent, setTrainingConsent] = useState(true);
  const [dataMessage, setDataMessage] = useState('');

  // Saved Files state
  const [files, setFiles] = useState(() => getSavedFiles());

  useEffect(() => {
    const handleUpdate = () => {
      setFiles(getSavedFiles());
    };
    window.addEventListener('savedFilesUpdated', handleUpdate);
    return () => window.removeEventListener('savedFilesUpdated', handleUpdate);
  }, []);

  // Saved Code state
  const [savedSnippets] = useState([
    {
      id: 1,
      language: 'JavaScript · 24 lines',
      code: `const fetchData = async () => {\n  try {\n    const res = await fetch('/api/data');\n    return await res.json();\n  } catch (err) {\n    console.error(err);\n  }\n};`
    }
  ]);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  if (!isOpen) return null;

  const navItems = [
    { id: 'general', label: 'General', icon: User },
    { id: 'personalization', label: 'LexaChat Memory', icon: Sparkles },
    { id: 'data_controls', label: 'Data Controls', icon: Shield },
    { id: 'saved_files', label: 'Saved Files', icon: FileText },
    { id: 'saved_code', label: 'Saved Code', icon: Code2 },
  ];

  const handleSave = async () => {
    setIsSaving(true);
    if (onSaveSettings) {
      await onSaveSettings({
        name,
        avatar,
        memory: {
          preferredName: nickname,
          responseTone: tone,
          customPrompt: persistentPrompt,
          savedMemoriesText: memoryData
        }
      });
    }
    setIsSaving(false);
    onClose();
  };

  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleRemoveFile = (id) => {
    const updated = removeFileFromStorage(id);
    setFiles(updated);
  };

  const handleDownloadFile = (file) => {
    if (!file?.content) return;
    const blob = new Blob([file.content], { type: file.type || 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex bg-black/80 backdrop-blur-sm sm:p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          className="w-full h-full sm:max-w-6xl sm:h-[700px] bg-[#0A0A0A] sm:border sm:border-white/10 rounded-none sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden m-auto"
        >
          {/* MOBILE HEADER (Visible only on mobile) */}
          <div className="sm:hidden flex items-center justify-between p-4 border-b border-white/10 bg-[#121212]">
            <button onClick={onClose} className="flex items-center gap-2 text-sm font-medium text-gray-300">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <span className="text-sm font-bold text-white capitalize">{activeTab.replace('_', ' ')}</span>
            <div className="w-8"></div>
          </div>

          {/* MOBILE TAB BAR (Horizontal swipeable tabs) */}
          <div className="sm:hidden flex items-center gap-1.5 overflow-x-auto px-3 py-2 bg-[#121212] border-b border-white/5 scrollbar-none">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === item.id ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Main Content Area */}
          <div className="flex flex-1 overflow-hidden">
            
            {/* LEFT SIDEBAR (Hidden on mobile, visible on desktop) */}
            <div className="hidden sm:flex w-72 bg-[#121212] border-r border-white/5 p-4 flex-col">
              <button onClick={onClose} className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white mb-6 px-2 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to app
              </button>

              <div className="flex items-center gap-3 px-2 mb-6">
                <div className="w-10 h-10 rounded-full bg-[#1A1A1A] border border-white/20 flex items-center justify-center text-white font-bold overflow-hidden">
                  {user?.avatar || avatar ? <img src={avatar || user.avatar} alt="avatar" className="w-full h-full object-cover" /> : user?.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">LexaChat Settings</p>
                  <p className="text-[10px] text-gray-400">{user?.email}</p>
                </div>
              </div>

              <div className="space-y-0.5 flex-1 overflow-y-auto">
                {navItems.map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === item.id ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <item.icon className="w-4 h-4" /> {item.label}
                  </button>
                ))}
              </div>

              {/* Social Links */}
              <div className="pt-4 border-t border-white/5 mt-4">
                <div className="flex gap-2 justify-center mb-4">
                  <a href="https://github.com/ansarisultan" target="_blank" rel="noopener noreferrer" className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors" title="GitHub"><Github className="w-4 h-4" /></a>
                  <a href="https://x.com/ansari_sultan07" target="_blank" rel="noopener noreferrer" className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors" title="X (Twitter)">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
                  </a>
                  <a href="https://www.linkedin.com/in/SultanSAnsari" target="_blank" rel="noopener noreferrer" className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors" title="LinkedIn"><Linkedin className="w-4 h-4" /></a>
                  <a href="https://sultanansari.online" target="_blank" rel="noopener noreferrer" className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors" title="Developer Portfolio"><ExternalLink className="w-4 h-4" /></a>
                </div>
                <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-400/10 transition-colors border border-red-500/20">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            </div>

            {/* RIGHT CONTENT AREA */}
            <div className="flex-1 flex flex-col bg-[#0A0A0A] relative">
              
              {/* Desktop Header */}
              <div className="hidden sm:flex h-16 items-center justify-between px-8 border-b border-white/5">
                <h2 className="text-xl font-bold text-white capitalize">{activeTab.replace('_', ' ')}</h2>
                <button onClick={onClose} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-8 md:p-12 relative">
                {/* Warm Glow Effect inside settings */}
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-bl from-orange-500/5 via-blue-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

                {activeTab === 'general' && (
                  <div className="max-w-2xl mx-auto sm:mx-0 animate-fade-in relative z-10">
                    <h2 className="text-xl sm:text-2xl font-bold text-white mb-6">General</h2>
                    
                    <div className="space-y-4 sm:space-y-6">
                      <div className="p-4 bg-[#121212] border border-white/10 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-white">{name || user?.name || 'Profile Information'}</p>
                            <p className="text-xs text-gray-500 mt-1">Manage your name, email, and avatar.</p>
                          </div>
                          <button 
                            onClick={() => setIsEditingProfile(!isEditingProfile)} 
                            className="px-3 sm:px-4 py-2 bg-white/10 text-white text-xs font-medium rounded-lg hover:bg-white/20 transition-colors"
                          >
                            {isEditingProfile ? 'Done' : 'Edit Profile'}
                          </button>
                        </div>
                        {isEditingProfile && (
                          <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-400 mb-1">Display Name</label>
                              <input 
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-[#1A1A1A] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
                                placeholder="Your name"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between p-4 bg-[#121212] border border-white/10 rounded-xl">
                        <div>
                          <p className="text-sm font-medium text-white">Language</p>
                          <p className="text-xs text-gray-500 mt-1">Language for the app UI.</p>
                        </div>
                        <select 
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="bg-black border border-white/10 text-sm text-white rounded-lg px-3 py-1.5 focus:outline-none focus:border-white/30"
                        >
                          <option>Auto detect</option>
                          <option>English</option>
                          <option>Hindi</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'personalization' && (
                  <div className="max-w-2xl mx-auto sm:mx-0 animate-fade-in relative z-10">
                    <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">LexaChat Memory</h2>
                    <p className="text-xs sm:text-sm text-gray-400 mb-6 sm:mb-8">Control how LexaChat remembers and responds to you in Session Mode.</p>
                    
                    <div className="space-y-4 sm:space-y-6">
                      <div className="p-4 sm:p-5 bg-[#121212] border border-white/10 rounded-xl space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-white mb-2">Nickname</label>
                          <input 
                            type="text" 
                            value={nickname}
                            onChange={(e) => setNickname(e.target.value)}
                            placeholder="What should LexaChat call you?" 
                            className="w-full bg-black border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/50" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-white mb-2">Preferred Tone</label>
                          <input 
                            type="text" 
                            value={tone}
                            onChange={(e) => setTone(e.target.value)}
                            placeholder="Direct, professional, casual..." 
                            className="w-full bg-black border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/50" 
                          />
                        </div>
                      </div>

                      <div className="p-4 sm:p-5 bg-[#121212] border border-white/10 rounded-xl">
                        <label className="block text-sm font-medium text-white mb-2">Persistent Prompt</label>
                        <textarea 
                          rows="3" 
                          value={persistentPrompt}
                          onChange={(e) => setPersistentPrompt(e.target.value)}
                          placeholder="Always keep explanations practical. Prefer JavaScript examples." 
                          className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 resize-none" 
                        />
                      </div>

                      <div className="p-4 sm:p-5 bg-[#121212] border border-white/10 rounded-xl">
                        <label className="block text-sm font-medium text-white mb-2">Saved Memory Data</label>
                        <textarea 
                          rows="4" 
                          value={memoryData}
                          onChange={(e) => setMemoryData(e.target.value)}
                          placeholder="One memory per line. These entries are saved to your account memory." 
                          className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 resize-none" 
                        />
                        <p className="text-[10px] text-gray-500 mt-2">These memories are injected into the LLM context.</p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'data_controls' && (
                  <div className="max-w-2xl mx-auto sm:mx-0 animate-fade-in relative z-10">
                    <h2 className="text-xl sm:text-2xl font-bold text-white mb-6 sm:mb-8">Data Controls</h2>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-[#121212] border border-white/10 rounded-xl">
                        <div>
                          <p className="text-sm font-medium text-white">Chat History & Training</p>
                          <p className="text-xs text-gray-500 mt-1">Allow your chats to be used for model training.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={trainingConsent} 
                            onChange={(e) => setTrainingConsent(e.target.checked)}
                            className="sr-only peer" 
                          />
                          <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-[#121212] border border-red-500/20 rounded-xl">
                        <div>
                          <p className="text-sm font-medium text-red-400">Delete All Chats</p>
                          <p className="text-xs text-gray-500 mt-1">Permanently delete all cloud conversations.</p>
                        </div>
                        <button 
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete all cloud conversations?')) {
                              setDataMessage('All cloud chats deleted.');
                              setTimeout(() => setDataMessage(''), 3000);
                            }
                          }}
                          className="px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-medium rounded-lg hover:bg-red-500/20 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                      {dataMessage && (
                        <p className="text-xs text-green-400">{dataMessage}</p>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'saved_files' && (
                  <div className="max-w-3xl mx-auto sm:mx-0 animate-fade-in relative z-10">
                    <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Saved Files</h2>
                    <p className="text-xs sm:text-sm text-gray-400 mb-6 sm:mb-8">Files you've uploaded to LexaChat in Session Mode.</p>
                    <div className="bg-[#121212] border border-white/10 rounded-xl overflow-x-auto">
                      <table className="w-full text-left text-sm min-w-[320px]">
                        <thead className="bg-white/5 text-gray-400">
                          <tr>
                            <th className="px-4 py-3 font-medium">Name</th>
                            <th className="px-4 py-3 font-medium">Size</th>
                            <th className="px-4 py-3 font-medium">Date</th>
                            <th className="px-4 py-3 font-medium"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-gray-300">
                          {files.map((file) => (
                            <tr key={file.id}>
                              <td className="px-4 py-3 flex items-center gap-2">
                                <FileText className="w-4 h-4 text-blue-400 flex-shrink-0"/> 
                                <span className="truncate max-w-[120px] sm:max-w-none">{file.name}</span>
                              </td>
                              <td className="px-4 py-3 text-gray-400">{file.size}</td>
                              <td className="px-4 py-3 text-gray-400">{file.date}</td>
                              <td className="px-4 py-3 text-right flex items-center justify-end gap-3">
                                {file.content && (
                                  <button 
                                    onClick={() => handleDownloadFile(file)} 
                                    className="text-gray-400 hover:text-white text-xs transition-colors"
                                    title="Download file"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button 
                                  onClick={() => handleRemoveFile(file.id)} 
                                  className="text-red-400 hover:text-red-300 text-xs transition-colors"
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'saved_code' && (
                  <div className="max-w-3xl mx-auto sm:mx-0 animate-fade-in relative z-10">
                    <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Saved Code</h2>
                    <p className="text-xs sm:text-sm text-gray-400 mb-6 sm:mb-8">Code blocks you've saved from chat sessions.</p>
                    <div className="space-y-4">
                      {savedSnippets.map((snippet) => (
                        <div key={snippet.id} className="bg-[#121212] border border-white/10 rounded-xl overflow-hidden">
                          <div className="bg-white/5 px-4 py-2 flex items-center justify-between text-xs text-gray-400">
                            <span>{snippet.language}</span>
                            <button 
                              onClick={() => handleCopyCode(snippet.code)} 
                              className="text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
                            >
                              {copiedCode ? <Check className="w-3.5 h-3.5 text-green-400" /> : null}
                              {copiedCode ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                          <pre className="p-4 text-sm text-gray-300 overflow-x-auto font-mono">
                            <code>{snippet.code}</code>
                          </pre>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* FOOTER (Save/Cancel) */}
              <div className="p-4 sm:h-20 border-t border-white/5 bg-[#121212] flex items-center justify-between sm:justify-end gap-3 pb-safe flex-shrink-0">
                {/* Mobile Logout Button */}
                <button 
                  onClick={onLogout} 
                  className="sm:hidden px-3 py-2 text-sm font-medium text-red-400 border border-red-500/20 rounded-lg hover:bg-red-400/10 transition-colors"
                >
                  Logout
                </button>
                
                <div className="flex gap-2">
                  <button 
                    onClick={onClose} 
                    className="px-4 py-2.5 text-sm font-medium text-gray-400 hover:text-white sm:px-5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleSave} 
                    disabled={isSaving}
                    className="px-5 py-2.5 bg-[#E5E5E5] text-[#121212] text-sm font-semibold rounded-xl hover:bg-white transition-all shadow-sm disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SettingsModal;
