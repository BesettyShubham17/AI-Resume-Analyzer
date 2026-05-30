import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, Upload, Send, CheckCircle, XCircle, AlertTriangle, Sparkles } from 'lucide-react';
import { resumeAPI } from '../services/api';
import GlassCard from '../components/GlassCard';
import toast from 'react-hot-toast';

const MatchRing = ({ score }) => {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const [anim, setAnim] = useState(0);
  useEffect(() => { setTimeout(() => setAnim(score), 300); }, [score]);
  const col = score >= 75 ? '#06B6D4' : score >= 50 ? '#10B981' : score >= 30 ? '#FFB800' : '#FF4F4F';
  return (
    <div className="relative inline-flex items-center justify-center w-36 h-36">
      <svg width="144" height="144" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="72" cy="72" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <circle cx="72" cy="72" r={r} fill="none" stroke={col} strokeWidth="8"
          strokeDasharray={circ}
          strokeDashoffset={circ - (anim / 100) * circ}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 2s ease', filter: `drop-shadow(0 0 8px ${col}60)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold" style={{ color: col }}>{score}%</span>
        <span className="text-xs text-text-muted">Match</span>
      </div>
    </div>
  );
};

const JobMatch = () => {
  const [resumes, setResumes] = useState([]);
  const [selected, setSelected] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await resumeAPI.getAll();
        if (data.success) {
          setResumes(data.resumes);
          if (data.resumes.length > 0) setSelected(data.resumes[0]._id);
        }
      } catch (e) { } finally { setFetching(false); }
    })();
  }, []);

  const handleMatch = async () => {
    if (!selected || !jobDesc.trim()) {
      toast.error('Please select a resume and enter a job description');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const { data } = await resumeAPI.jobMatch(selected, jobDesc);
      if (data.success) setResult(data.match);
    } catch (e) {
      toast.error('Analysis failed. Please try again.');
    } finally { setLoading(false); }
  };

  if (!fetching && !resumes.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Briefcase size={48} className="text-text-muted mb-4" />
        <h2 className="text-xl font-bold mb-2">No Resumes Found</h2>
        <p className="text-text-secondary text-sm mb-6">Upload a resume first to run job matching</p>
        <Link to="/upload" className="btn-neon px-6 py-3 text-sm flex items-center gap-2"><Upload size={16} />Upload Resume</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Job Match</h1>
        <p className="text-text-secondary text-sm mt-1">Compare your resume against a job description</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <GlassCard hover={false}>
          <h3 className="text-sm font-semibold mb-5">Match Settings</h3>

          <div className="space-y-4">
            <div>
              <label className="text-xs text-text-muted mb-2 block">Select Resume</label>
              <select
                value={selected}
                onChange={e => setSelected(e.target.value)}
                className="glass-input w-full px-4 py-2.5 text-sm"
              >
                {resumes.map(r => (
                  <option key={r._id} value={r._id} style={{ background: '#0D1321' }}>{r.originalName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-text-muted mb-2 block">Job Description</label>
              <textarea
                value={jobDesc}
                onChange={e => setJobDesc(e.target.value)}
                placeholder="Paste the full job description here...&#10;&#10;Include requirements, responsibilities, and qualifications for best results."
                rows={10}
                className="glass-input w-full px-4 py-3 text-sm resize-none"
              />
            </div>

            <button
              onClick={handleMatch}
              disabled={loading || !jobDesc.trim()}
              className="btn-neon w-full py-3 text-sm flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <><Sparkles size={16} />Analyze Match</>
              )}
            </button>
          </div>
        </GlassCard>

        {/* Results Panel */}
        <div className="space-y-4">
          {!result && !loading && (
            <GlassCard hover={false} className="h-full flex items-center justify-center min-h-[300px]">
              <div className="text-center">
                <Briefcase size={40} className="text-text-muted mx-auto mb-3" />
                <p className="text-text-secondary text-sm">Enter a job description and click analyze to see your match score</p>
              </div>
            </GlassCard>
          )}

          {loading && (
            <GlassCard hover={false} className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 border-4 border-neon-blue/20 border-t-neon-blue rounded-full animate-spin" />
              <p className="text-sm text-text-secondary">Analyzing job compatibility...</p>
            </GlassCard>
          )}

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Match Score */}
                <GlassCard hover={false} className="flex flex-col items-center py-6">
                  <MatchRing score={result.matchScore} />
                  <div className="mt-4 text-center">
                    <p className="font-bold text-lg">{result.fitLevel} Match</p>
                    <p className="text-xs text-text-muted mt-1">Job Compatibility</p>
                  </div>
                </GlassCard>

                {/* Matching Skills */}
                {result.matchingSkills?.length > 0 && (
                  <GlassCard hover={false}>
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle size={16} className="text-neon-green" />
                      <h4 className="text-sm font-semibold">Matching Skills</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.matchingSkills.map((s, i) => (
                        <span key={i} className="px-2.5 py-1 text-xs rounded-full bg-neon-green/10 border border-neon-green/20 text-neon-green">{s}</span>
                      ))}
                    </div>
                  </GlassCard>
                )}

                {/* Missing Requirements */}
                {result.missingRequirements?.length > 0 && (
                  <GlassCard hover={false}>
                    <div className="flex items-center gap-2 mb-3">
                      <XCircle size={16} className="text-red-400" />
                      <h4 className="text-sm font-semibold">Missing Requirements</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.missingRequirements.map((s, i) => (
                        <span key={i} className="px-2.5 py-1 text-xs rounded-full bg-red-500/10 border border-red-500/20 text-red-400">{s}</span>
                      ))}
                    </div>
                  </GlassCard>
                )}

                {/* Recommendations */}
                {result.recommendations?.length > 0 && (
                  <GlassCard hover={false}>
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle size={16} className="text-yellow-400" />
                      <h4 className="text-sm font-semibold">Recommendations</h4>
                    </div>
                    <ul className="space-y-2">
                      {result.recommendations.map((r, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-text-secondary">
                          <span className="text-neon-blue mt-0.5">•</span> {r}
                        </li>
                      ))}
                    </ul>
                  </GlassCard>
                )}

                {/* Suggested Roles */}
                {result.suggestedRoles?.length > 0 && (
                  <GlassCard hover={false}>
                    <div className="flex items-center gap-2 mb-3">
                      <Briefcase size={16} className="text-neon-blue" />
                      <h4 className="text-sm font-semibold">You May Also Qualify For</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.suggestedRoles.map((r, i) => (
                        <span key={i} className="px-3 py-1.5 text-xs rounded-xl glass border border-neon-blue/20 text-neon-blue">{r}</span>
                      ))}
                    </div>
                  </GlassCard>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default JobMatch;
