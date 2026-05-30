import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Sparkles, Bot } from 'lucide-react';
import { resumeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ChatBot = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, from: 'bot', text: `Hi ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm your AI career advisor. Ask me anything about your resume, ATS optimization, or career tips!` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { id: Date.now(), from: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await resumeAPI.chat(text);
      setMessages(prev => [...prev, { id: Date.now() + 1, from: 'bot', text: data.response }]);
    } catch (e) {
      setMessages(prev => [...prev, { id: Date.now() + 1, from: 'bot', text: "I'm sorry, I couldn't process that right now. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = ['How can I improve my ATS score?', 'What keywords should I add?', 'Best resume format?'];

  return (
    <>
      {/* Trigger Button */}
      <motion.button
        onClick={() => setOpen(!open)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full btn-neon flex items-center justify-center shadow-2xl z-50"
      >
        <AnimatePresence mode="wait">
          {open
            ? <motion.div key="x" initial={{ rotate: -90 }} animate={{ rotate: 0 }}><X size={22} /></motion.div>
            : <motion.div key="chat" initial={{ rotate: 90 }} animate={{ rotate: 0 }}><MessageCircle size={22} /></motion.div>
          }
        </AnimatePresence>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-24 right-6 w-80 sm:w-96 glass-card z-50 flex flex-col overflow-hidden"
            style={{ height: '480px', maxHeight: 'calc(100vh - 140px)' }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-white/5 flex-shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center">
                <Bot size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold">AI Career Advisor</p>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
                  <p className="text-xs text-text-muted">Always online</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map(msg => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.from === 'bot' && (
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                      <Sparkles size={12} />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      msg.from === 'user'
                        ? 'bg-gradient-to-r from-neon-blue to-neon-purple text-white'
                        : 'glass border border-white/8 text-text-secondary'
                    }`}
                  >
                    {msg.text}
                  </div>
                </motion.div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                    <Sparkles size={12} />
                  </div>
                  <div className="glass border border-white/8 px-4 py-3 rounded-2xl flex gap-1.5 items-center">
                    {[0, 1, 2].map(i => (
                      <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-neon-blue"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {messages.length === 1 && !loading && (
                <div className="space-y-2 mt-2">
                  {suggestions.map((s, i) => (
                    <button key={i} onClick={() => { setInput(s); }}
                      className="w-full text-left text-xs px-3 py-2 rounded-xl glass border border-white/8 text-text-secondary hover:text-neon-blue hover:border-neon-blue/20 transition-all"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-white/5 flex-shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && send()}
                  placeholder="Ask anything..."
                  className="glass-input flex-1 px-4 py-2.5 text-sm"
                />
                <button
                  onClick={send}
                  disabled={!input.trim() || loading}
                  className="btn-neon w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 disabled:opacity-50"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatBot;
