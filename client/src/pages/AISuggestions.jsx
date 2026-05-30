import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Copy, CheckCheck, Upload, ChevronDown, ArrowUpRight } from 'lucide-react';
import { resumeAPI } from '../services/api';
import GlassCard from '../components/GlassCard';
import toast from 'react-hot-toast';

const impactColors = {
  high: { text: 'text-red-400', bg: 'bg-red-400/10 border-red-400/20' },
  medium: { text: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/20' },
  low: { text: 'text-neon-green', bg: 'bg-neon-green/10 border-neon-green/20' },
};

const typeLabels = {
  bullet_point: 'Bullet Point',
  grammar: 'Grammar',
  action_verb: 'Action Verb',
  rewrite: 'Rewrite',
  general: 'General',
};

const SuggestionCard = ({ suggestion, index }) => {
  const [copied, setCopied] = useState(false);
  const impact = impactColors[suggestion.impact] || impactColors.medium;

  const copy = () => {
    navigator.clipboard.writeText(suggestion.suggestion);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Copied to clipboard!');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
    >
      <GlassCard>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${impact.bg} ${impact.text}`}>
              {suggestion.impact?.toUpperCase()} IMPACT
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium glass border border-white/10 text-text-secondary">
              {typeLabels[suggestion.type] || suggestion.type}
            </span>
            {suggestion.section && suggestion.section !== 'general' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium glass border border-neon-blue/20 text-neon-blue capitalize">
                {suggestion.section}
              </span>
            )}
          </div>
          <button
            onClick={copy}
            className="p-2 glass rounded-lg hover:bg-white/10 transition-colors flex-shrink-0"
            title="Copy suggestion"
          >
            {copied ? <CheckCheck size={16} className="text-neon-green" /> : <Copy size={16} className="text-text-muted" />}
          </button>
        </div>

        {suggestion.original && (
          <div className="mb-3 p-3 rounded-lg bg-red-500/5 border border-red-500/10">
            <p className="text-xs text-text-muted mb-1">Original</p>
            <p className="text-sm text-text-secondary line-through">{suggestion.original}</p>
          </div>
        )}

        <div className="p-3 rounded-lg bg-neon-blue/5 border border-neon-blue/10">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles size={12} className="text-neon-blue" />
            <p className="text-xs text-neon-blue">AI Suggestion</p>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">{suggestion.suggestion}</p>
        </div>
      </GlassCard>
    </motion.div>
  );
};

const AISuggestions = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [selected, setSelected] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadResumes(); }, []);
  useEffect(() => { if (selected) loadSuggestions(selected); }, [selected]);

  const loadResumes = async () => {
    try {
      const { data } = await resumeAPI.getAll();
      if (data.success && data.resumes.length > 0) {
        setResumes(data.resumes);
        setSelected(data.resumes[0]._id);
      } else { setLoading(false); }
    } catch (e) { setLoading(false); }
  };

  const loadSuggestions = async (id) => {
    setLoading(true);
    try {
      const { data } = await resumeAPI.getSuggestions(id);
      if (data.success) setSuggestions(data.suggestions);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const filtered = filter === 'all' ? suggestions : suggestions.filter(s => s.impact === filter || s.type === filter);

  if (!loading && !resumes.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Sparkles size={48} className="text-text-muted mb-4" />
        <h2 className="text-xl font-bold mb-2">No Suggestions Yet</h2>
        <p className="text-text-secondary text-sm mb-6">Upload a resume to get AI-powered improvement suggestions</p>
        <Link to="/upload" className="btn-neon px-6 py-3 text-sm flex items-center gap-2"><Upload size={16} />Upload Resume</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">AI Suggestions</h1>
          <p className="text-text-secondary text-sm mt-1">AI-generated improvements for your resume</p>
        </div>
        {resumes.length > 1 && (
          <select value={selected} onChange={e => setSelected(e.target.value)} className="glass-input px-4 py-2 text-sm">
            {resumes.map(r => <option key={r._id} value={r._id} style={{ background: '#0D1321' }}>{r.originalName}</option>)}
          </select>
        )}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'high', 'medium', 'low', 'action_verb', 'grammar', 'rewrite'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              filter === f
                ? 'bg-gradient-to-r from-neon-blue to-neon-purple text-white'
                : 'glass border border-white/10 text-text-secondary hover:text-white'
            }`}
          >
            {f === 'all' ? 'All' : f.replace('_', ' ').replace(/^\w/, c => c.toUpperCase())}
          </button>
        ))}
      </div>

      {/* Stats bar */}
      {suggestions.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {['high', 'medium', 'low'].map(level => {
            const count = suggestions.filter(s => s.impact === level).length;
            const colors = { high: '#FF4F4F', medium: '#FFB800', low: '#06B6D4' };
            return (
              <GlassCard key={level} hover={false} className="text-center py-4">
                <p className="text-2xl font-bold" style={{ color: colors[level] }}>{count}</p>
                <p className="text-xs text-text-muted capitalize mt-1">{level} priority</p>
              </GlassCard>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((s, i) => <SuggestionCard key={s._id || i} suggestion={s} index={i} />)}
        </div>
      ) : (
        <GlassCard className="text-center py-12" hover={false}>
          <Sparkles size={36} className="text-text-muted mx-auto mb-3" />
          <p className="text-text-secondary">No suggestions match this filter</p>
        </GlassCard>
      )}
    </div>
  );
};

export default AISuggestions;
