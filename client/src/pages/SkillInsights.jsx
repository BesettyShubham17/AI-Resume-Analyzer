import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lightbulb, Code, Users, TrendingUp, Upload } from 'lucide-react';
import { resumeAPI } from '../services/api';
import GlassCard from '../components/GlassCard';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip
} from 'recharts';

const SkillInsights = () => {
  const [resumeData, setResumeData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data: stats } = await resumeAPI.getDashboardStats();
        if (stats.success && stats.stats.latestResume) {
          setResumeData(stats.stats.latestResume);
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const trendingSkills = [
    'AI/ML', 'TypeScript', 'Rust', 'Next.js', 'Kubernetes',
    'GraphQL', 'Terraform', 'Solidity', 'WebAssembly', 'Edge Computing'
  ];

  const radarData = [
    { subject: 'Frontend', A: 80 },
    { subject: 'Backend', A: 70 },
    { subject: 'DevOps', A: 50 },
    { subject: 'Data', A: 60 },
    { subject: 'Design', A: 40 },
    { subject: 'Leadership', A: 65 },
  ];

  const Skeleton = ({ className }) => <div className={`skeleton ${className}`} />;

  if (!loading && !resumeData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Lightbulb size={48} className="text-text-muted mb-4" />
        <h2 className="text-xl font-bold mb-2">No Skills Data</h2>
        <p className="text-text-secondary text-sm mb-6">Upload a resume to extract your skills</p>
        <Link to="/upload" className="btn-neon px-6 py-3 text-sm flex items-center gap-2"><Upload size={16} />Upload Resume</Link>
      </div>
    );
  }

  const technical = resumeData?.skills?.technical || [];
  const soft = resumeData?.skills?.soft || [];
  const missing = resumeData?.skills?.missing || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Skill Insights</h1>
        <p className="text-text-secondary text-sm mt-1">Extracted skills and market gap analysis</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-56" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Technical Skills', count: technical.length, icon: Code, color: '#10B981' },
              { label: 'Soft Skills', count: soft.length, icon: Users, color: '#F59E0B' },
              { label: 'Missing Skills', count: missing.length, icon: TrendingUp, color: '#3B82F6' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <GlassCard className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${s.color}15` }}>
                    <s.icon size={22} style={{ color: s.color }} />
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">{s.label}</p>
                    <p className="text-2xl font-bold" style={{ color: s.color }}>{s.count}</p>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Technical Skills */}
            <GlassCard hover={false}>
              <div className="flex items-center gap-2 mb-5">
                <Code size={18} className="text-neon-blue" />
                <h3 className="text-sm font-semibold">Technical Skills</h3>
                <span className="ml-auto text-xs text-text-muted">{technical.length} found</span>
              </div>
              {technical.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {technical.map((s, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium glass border border-neon-blue/20 text-neon-blue hover:border-neon-blue/50 hover:bg-neon-blue/10 transition-all cursor-default"
                    >
                      {s}
                    </motion.span>
                  ))}
                </div>
              ) : (
                <p className="text-text-muted text-sm">No technical skills detected</p>
              )}
            </GlassCard>

            {/* Soft Skills */}
            <GlassCard hover={false}>
              <div className="flex items-center gap-2 mb-5">
                <Users size={18} className="text-neon-purple" />
                <h3 className="text-sm font-semibold">Soft Skills</h3>
                <span className="ml-auto text-xs text-text-muted">{soft.length} found</span>
              </div>
              {soft.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {soft.map((s, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium glass border border-neon-purple/20 text-neon-purple hover:border-neon-purple/50 hover:bg-neon-purple/10 transition-all cursor-default"
                    >
                      {s}
                    </motion.span>
                  ))}
                </div>
              ) : (
                <p className="text-text-muted text-sm">No soft skills detected</p>
              )}
            </GlassCard>

            {/* Skill Radar */}
            <GlassCard hover={false}>
              <h3 className="text-sm font-semibold mb-4">Skill Domain Overview</h3>
              <ResponsiveContainer width="100%" height={250}>
                <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                  <PolarGrid stroke="rgba(255,255,255,0.07)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                  <Radar dataKey="A" stroke="#10B981" fill="#10B981" fillOpacity={0.15} strokeWidth={2} />
                  <Tooltip contentStyle={{ background: '#0D1321', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff', fontSize: 12 }} />
                </RadarChart>
              </ResponsiveContainer>
            </GlassCard>

            {/* Missing & Trending */}
            <div className="space-y-4">
              {missing.length > 0 && (
                <GlassCard hover={false}>
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp size={18} className="text-neon-pink" />
                    <h3 className="text-sm font-semibold">Skills to Add</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {missing.map((s, i) => (
                      <span key={i} className="px-3 py-1.5 rounded-xl text-xs font-medium glass border border-red-500/20 text-red-400">
                        + {s}
                      </span>
                    ))}
                  </div>
                </GlassCard>
              )}

              <GlassCard hover={false}>
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp size={18} className="text-neon-green" />
                  <h3 className="text-sm font-semibold">Trending in 2025</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {trendingSkills.map((s, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-xl text-xs font-medium glass border border-neon-green/20 text-neon-green">
                      {s}
                    </span>
                  ))}
                </div>
              </GlassCard>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SkillInsights;
