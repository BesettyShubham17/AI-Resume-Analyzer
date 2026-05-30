import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3, CheckCircle, AlertTriangle, XCircle, Upload,
  TrendingUp, Eye, Hash, FileText
} from 'lucide-react';
import { resumeAPI } from '../services/api';
import GlassCard from '../components/GlassCard';
import ScoreCircle from '../components/ScoreCircle';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const ProgressBar = ({ value, color }) => (
  <div className="progress-bar flex-1">
    <motion.div
      className="progress-fill"
      initial={{ width: 0 }}
      animate={{ width: `${value}%` }}
      transition={{ duration: 1.2, ease: 'easeOut' }}
      style={{ background: `linear-gradient(90deg, ${color}, ${color}88)` }}
    />
  </div>
);

const ATSAnalysis = () => {
  const [searchParams] = useSearchParams();
  const resumeId = searchParams.get('id');
  const [data, setData] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [selected, setSelected] = useState(resumeId);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResumes();
  }, []);

  useEffect(() => {
    if (selected) loadAnalysis(selected);
  }, [selected]);

  const loadResumes = async () => {
    try {
      const { data: r } = await resumeAPI.getAll();
      if (r.success) {
        setResumes(r.resumes);
        if (!selected && r.resumes.length > 0) {
          setSelected(r.resumes[0]._id);
        }
      }
    } catch (e) { console.error(e); }
  };

  const loadAnalysis = async (id) => {
    setLoading(true);
    try {
      const { data: r } = await resumeAPI.getAnalysis(id);
      if (r.success) setData(r);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  if (!resumes.length && !loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <BarChart3 size={48} className="text-text-muted mb-4" />
        <h2 className="text-xl font-bold mb-2">No Resumes Analyzed</h2>
        <p className="text-text-secondary text-sm mb-6">Upload a resume to see your ATS analysis</p>
        <Link to="/upload" className="btn-neon px-6 py-3 text-sm">Upload Resume</Link>
      </div>
    );
  }

  const breakdownData = data?.resume?.sections ? [
    { name: 'Content', value: data.analysis?.breakdown?.content || 0 },
    { name: 'Format', value: data.analysis?.breakdown?.formatting || 0 },
    { name: 'Keywords', value: data.analysis?.breakdown?.keywords || 0 },
    { name: 'Readability', value: data.analysis?.breakdown?.readability || 0 },
    { name: 'Impact', value: data.analysis?.breakdown?.impact || 0 },
  ] : [];

  const sectionChecks = data?.resume?.sections ? [
    { name: 'Contact Info', ok: data.resume.sections.hasContact },
    { name: 'Professional Summary', ok: data.resume.sections.hasSummary },
    { name: 'Work Experience', ok: data.resume.sections.hasExperience },
    { name: 'Education', ok: data.resume.sections.hasEducation },
    { name: 'Skills', ok: data.resume.sections.hasSkills },
    { name: 'Projects', ok: data.resume.sections.hasProjects },
  ] : [];

  const Skeleton = ({ className }) => <div className={`skeleton ${className}`} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">ATS Analysis</h1>
          <p className="text-text-secondary text-sm mt-1">Detailed ATS compatibility report</p>
        </div>
        {resumes.length > 1 && (
          <select
            value={selected || ''}
            onChange={e => setSelected(e.target.value)}
            className="glass-input px-4 py-2 text-sm pr-10"
          >
            {resumes.map(r => (
              <option key={r._id} value={r._id} style={{ background: '#0D1321' }}>
                {r.originalName}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64" />
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-40" />
          </div>
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Score Circle */}
            <GlassCard className="flex flex-col items-center justify-center py-8">
              <ScoreCircle score={data.resume.atsScore} size={180} />
              <div className="mt-6 text-center">
                <p className="text-sm font-medium mb-1">
                  {data.resume.atsScore >= 80 ? '🎉 Excellent' : data.resume.atsScore >= 60 ? '👍 Good' : data.resume.atsScore >= 40 ? '⚠️ Fair' : '❌ Needs Work'}
                </p>
                <p className="text-xs text-text-muted">ATS Compatibility</p>
              </div>
            </GlassCard>

            {/* Breakdown */}
            <div className="lg:col-span-2 space-y-4">
              <GlassCard hover={false}>
                <h3 className="text-sm font-semibold text-text-secondary mb-5">Score Breakdown</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Content Quality', val: data.analysis?.breakdown?.content || 0, color: '#10B981' },
                    { label: 'Formatting', val: data.analysis?.breakdown?.formatting || 0, color: '#F59E0B' },
                    { label: 'Keywords', val: data.analysis?.breakdown?.keywords || 0, color: '#3B82F6' },
                    { label: 'Readability', val: data.analysis?.breakdown?.readability || 0, color: '#06B6D4' },
                    { label: 'Impact', val: data.analysis?.breakdown?.impact || 0, color: '#FFB800' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xs text-text-secondary w-32 shrink-0">{item.label}</span>
                      <ProgressBar value={item.val} color={item.color} />
                      <span className="text-xs font-bold w-10 text-right" style={{ color: item.color }}>{item.val}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>

              {/* Readability */}
              <div className="grid grid-cols-2 gap-4">
                <GlassCard hover={false}>
                  <Eye size={20} className="text-neon-blue mb-2" />
                  <p className="text-xs text-text-muted">Readability</p>
                  <p className="text-xl font-bold text-neon-blue mt-1">{data.resume.readability?.score || 0}</p>
                  <p className="text-xs text-text-secondary mt-1">{data.resume.readability?.level || 'N/A'}</p>
                </GlassCard>
                <GlassCard hover={false}>
                  <Hash size={20} className="text-neon-purple mb-2" />
                  <p className="text-xs text-text-muted">Keyword Density</p>
                  <p className="text-xl font-bold text-neon-purple mt-1">{data.resume.keywords?.density || 0}%</p>
                  <p className="text-xs text-text-secondary mt-1">{data.resume.keywords?.found?.length || 0} keywords found</p>
                </GlassCard>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sections Check */}
            <GlassCard hover={false}>
              <h3 className="text-sm font-semibold text-text-secondary mb-4">Resume Sections</h3>
              <div className="grid grid-cols-2 gap-3">
                {sectionChecks.map((s, i) => (
                  <div key={i} className="flex items-center gap-2">
                    {s.ok
                      ? <CheckCircle size={16} className="text-neon-green flex-shrink-0" />
                      : <XCircle size={16} className="text-red-400 flex-shrink-0" />
                    }
                    <span className={`text-xs ${s.ok ? 'text-text-secondary' : 'text-text-muted line-through'}`}>{s.name}</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Keywords */}
            <GlassCard hover={false}>
              <h3 className="text-sm font-semibold text-text-secondary mb-4">Keywords Analysis</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-text-muted mb-2">Found ({data.resume.keywords?.found?.length || 0})</p>
                  <div className="flex flex-wrap gap-1.5">
                    {data.resume.keywords?.found?.slice(0, 8).map((k, i) => (
                      <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-neon-green/10 text-neon-green border border-neon-green/20">{k}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-text-muted mb-2">Missing ({data.resume.keywords?.missing?.length || 0})</p>
                  <div className="flex flex-wrap gap-1.5">
                    {data.resume.keywords?.missing?.slice(0, 8).map((k, i) => (
                      <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-red-500/10 text-red-400 border border-red-500/20">{k}</span>
                    ))}
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Strengths */}
            <GlassCard hover={false}>
              <h3 className="text-sm font-semibold text-text-secondary mb-4">Strengths</h3>
              <div className="space-y-2">
                {data.analysis?.strengths?.map((s, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle size={14} className="text-neon-green mt-0.5 flex-shrink-0" />
                    <span className="text-xs text-text-secondary">{s}</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Weaknesses */}
            <GlassCard hover={false}>
              <h3 className="text-sm font-semibold text-text-secondary mb-4">Areas to Improve</h3>
              <div className="space-y-2">
                {data.analysis?.weaknesses?.map((w, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <AlertTriangle size={14} className="text-yellow-400 mt-0.5 flex-shrink-0" />
                    <span className="text-xs text-text-secondary">{w}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Formatting Issues */}
          {data.resume.formatting?.issues?.length > 0 && (
            <GlassCard hover={false}>
              <h3 className="text-sm font-semibold text-text-secondary mb-4">Formatting Suggestions</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {data.resume.formatting?.suggestions?.map((s, i) => (
                  <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-white/3">
                    <TrendingUp size={14} className="text-neon-blue mt-0.5 flex-shrink-0" />
                    <span className="text-xs text-text-secondary">{s}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}
        </>
      ) : null}
    </div>
  );
};

export default ATSAnalysis;
