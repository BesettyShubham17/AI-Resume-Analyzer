import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { BarChart3, Upload, TrendingUp, FileText, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { resumeAPI } from '../services/api';
import GlassCard from '../components/GlassCard';
import ScoreCircle from '../components/ScoreCircle';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const { data } = await resumeAPI.getDashboardStats();
      if (data.success) setStats(data.stats);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const breakdownData = stats?.breakdown ? [
    { name: 'Content', value: stats.breakdown.content, fill: '#10B981' },
    { name: 'Format', value: stats.breakdown.formatting, fill: '#F59E0B' },
    { name: 'Keywords', value: stats.breakdown.keywords, fill: '#3B82F6' },
    { name: 'Readability', value: stats.breakdown.readability, fill: '#06B6D4' },
    { name: 'Impact', value: stats.breakdown.impact, fill: '#FFB800' },
  ] : [];

  const Skeleton = ({ className }) => <div className={`skeleton ${className}`} />;

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  const hasData = stats && stats.totalResumes > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-text-secondary text-sm mt-1">Here's your resume analytics overview</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'ATS Score', value: stats?.latestScore || 0, icon: BarChart3, color: '#10B981', suffix: '/100' },
          { label: 'Resumes', value: stats?.totalResumes || 0, icon: FileText, color: '#F59E0B', suffix: '' },
          { label: 'Avg Score', value: stats?.averageScore || 0, icon: TrendingUp, color: '#06B6D4', suffix: '%' },
          { label: 'Profile', value: stats?.profileCompletion || 0, icon: CheckCircle, color: '#FFB800', suffix: '%' },
        ].map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <GlassCard className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `${s.color}15` }}>
                <s.icon size={22} style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-xs text-text-muted">{s.label}</p>
                <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}{s.suffix}</p>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {!hasData ? (
        <GlassCard className="text-center py-16">
          <Upload size={48} className="text-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Resumes Yet</h3>
          <p className="text-text-secondary text-sm mb-6">Upload your first resume to get AI-powered analysis</p>
          <Link to="/upload" className="btn-neon px-6 py-3 text-sm inline-flex items-center gap-2">
            <Upload size={16} /> Upload Resume
          </Link>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Score Circle */}
          <GlassCard>
            <h3 className="text-sm font-semibold text-text-secondary mb-6">Latest ATS Score</h3>
            <div className="flex flex-col items-center">
              <ScoreCircle score={stats.latestScore} size={180} />
              <div className="mt-6 grid grid-cols-2 gap-4 w-full">
                <div>
                  <p className="text-xs text-text-muted mb-2">Strengths</p>
                  {stats.strengths?.slice(0, 3).map((s, i) => (
                    <div key={i} className="flex items-start gap-2 mb-1.5">
                      <CheckCircle size={14} className="text-neon-green mt-0.5 flex-shrink-0" />
                      <span className="text-xs text-text-secondary">{s}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-xs text-text-muted mb-2">Improvements</p>
                  {stats.weaknesses?.slice(0, 3).map((w, i) => (
                    <div key={i} className="flex items-start gap-2 mb-1.5">
                      <AlertTriangle size={14} className="text-yellow-400 mt-0.5 flex-shrink-0" />
                      <span className="text-xs text-text-secondary">{w}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Score Breakdown Chart */}
          <GlassCard>
            <h3 className="text-sm font-semibold text-text-secondary mb-6">Score Breakdown</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={breakdownData} barSize={32}>
                <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: '#0D1321', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff', fontSize: 13 }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {breakdownData.map((entry, i) => (
                    <motion.rect key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>

          {/* Skills */}
          {stats.latestResume?.skills && (
            <GlassCard>
              <h3 className="text-sm font-semibold text-text-secondary mb-4">Extracted Skills</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-text-muted mb-2">Technical Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {stats.latestResume.skills.technical?.map((s, i) => (
                      <span key={i} className="px-3 py-1 rounded-full text-xs glass border border-neon-blue/20 text-neon-blue">{s}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-text-muted mb-2">Soft Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {stats.latestResume.skills.soft?.map((s, i) => (
                      <span key={i} className="px-3 py-1 rounded-full text-xs glass border border-neon-purple/20 text-neon-purple">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Resume History */}
          <GlassCard>
            <h3 className="text-sm font-semibold text-text-secondary mb-4">Resume History</h3>
            <div className="space-y-3">
              {stats.resumeHistory?.map((r, i) => (
                <Link key={i} to={`/ats-analysis?id=${r._id}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors">
                  <FileText size={18} className="text-neon-blue flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{r.name}</p>
                    <p className="text-xs text-text-muted">{new Date(r.date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold" style={{ color: r.score >= 70 ? '#06B6D4' : r.score >= 50 ? '#FFB800' : '#FF4F4F' }}>
                      {r.score}
                    </span>
                    <p className="text-xs text-text-muted">ATS</p>
                  </div>
                </Link>
              ))}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
