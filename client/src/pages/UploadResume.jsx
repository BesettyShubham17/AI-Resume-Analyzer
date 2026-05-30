import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, CheckCircle, X, Zap, AlertCircle } from 'lucide-react';
import { resumeAPI } from '../services/api';
import GlassCard from '../components/GlassCard';
import toast from 'react-hot-toast';

const UploadResume = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const onDrop = useCallback((accepted, rejected) => {
    setError('');
    if (rejected.length > 0) {
      setError('Only PDF files are accepted (max 10MB)');
      return;
    }
    setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  });

  const stages = ['Uploading...', 'Parsing PDF...', 'Extracting skills...', 'Running AI analysis...', 'Generating insights...'];

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    setProgress(0);

    let stageIdx = 0;
    const stageInterval = setInterval(() => {
      setProgress(p => Math.min(p + 15, 85));
      setStage(stages[stageIdx]);
      stageIdx = Math.min(stageIdx + 1, stages.length - 1);
    }, 1200);

    try {
      const formData = new FormData();
      formData.append('resume', file);
      const { data } = await resumeAPI.upload(formData);

      clearInterval(stageInterval);
      setProgress(100);
      setStage('Analysis complete!');

      if (data.success) {
        toast.success('Resume analyzed successfully!');
        setTimeout(() => navigate(`/ats-analysis?id=${data.resume._id}`), 800);
      }
    } catch (err) {
      clearInterval(stageInterval);
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
      setUploading(false);
      setProgress(0);
      setStage('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Upload Resume</h1>
        <p className="text-text-secondary text-sm mt-1">Upload your PDF resume for AI-powered analysis</p>
      </div>

      {/* Dropzone */}
      <GlassCard hover={false} className={`p-0 overflow-hidden ${isDragActive ? 'border-neon-blue/60' : ''}`}>
        <div
          {...getRootProps()}
          className={`relative p-12 text-center cursor-pointer transition-all duration-300 rounded-2xl ${
            isDragActive ? 'bg-neon-blue/5' : 'hover:bg-white/2'
          }`}
        >
          <input {...getInputProps()} />

          {/* Animated rings */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {isDragActive && (
              <>
                <motion.div className="absolute w-32 h-32 rounded-full border border-neon-blue/20" animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }} transition={{ repeat: Infinity, duration: 2 }} />
                <motion.div className="absolute w-48 h-48 rounded-full border border-neon-blue/10" animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0, 0.3] }} transition={{ repeat: Infinity, duration: 2, delay: 0.3 }} />
              </>
            )}
          </div>

          <motion.div
            animate={isDragActive ? { scale: 1.1, y: -5 } : { scale: 1, y: 0 }}
            className="relative z-10"
          >
            <div className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-6 transition-all ${
              isDragActive
                ? 'bg-neon-blue/20 shadow-lg shadow-neon-blue/20'
                : 'bg-white/5'
            }`}>
              <Upload size={36} className={isDragActive ? 'text-neon-blue' : 'text-text-muted'} />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
            </h3>
            <p className="text-text-secondary text-sm mb-4">or click to browse files</p>
            <span className="px-4 py-1.5 rounded-full text-xs glass border border-white/10 text-text-muted">
              PDF only · Max 10MB
            </span>
          </motion.div>
        </div>
      </GlassCard>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
          >
            <AlertCircle size={18} className="flex-shrink-0" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* File Preview */}
      <AnimatePresence>
        {file && !uploading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <GlassCard hover={false}>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-neon-blue/10 flex items-center justify-center">
                  <FileText size={24} className="text-neon-blue" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{file.name}</p>
                  <p className="text-xs text-text-muted mt-0.5">{(file.size / 1024 / 1024).toFixed(2)} MB · PDF</p>
                </div>
                <button onClick={() => setFile(null)} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                  <X size={18} className="text-text-muted" />
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Progress */}
      <AnimatePresence>
        {uploading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <GlassCard hover={false} glow className="text-center py-8">
              <div className="relative w-24 h-24 mx-auto mb-6">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
                  <circle
                    cx="48" cy="48" r="40" fill="none"
                    stroke="url(#grad)" strokeWidth="6"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - progress / 100)}`}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                  />
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#10B981" />
                      <stop offset="100%" stopColor="#F59E0B" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-neon-blue">{progress}%</span>
                </div>
              </div>

              <motion.div
                key={stage}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-center gap-2"
              >
                <Zap size={16} className="text-neon-blue" />
                <span className="text-sm font-medium">{stage}</span>
              </motion.div>

              <div className="mt-4 flex justify-center gap-1">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-neon-blue"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success */}
      {progress === 100 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-center gap-3 p-4 rounded-xl bg-neon-green/10 border border-neon-green/20 text-neon-green"
        >
          <CheckCircle size={20} />
          <span className="font-medium">Analysis complete! Redirecting...</span>
        </motion.div>
      )}

      {/* CTA */}
      {file && !uploading && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={handleUpload}
          className="btn-neon w-full py-4 text-base flex items-center justify-center gap-2"
        >
          <Zap size={18} />
          Analyze with AI
        </motion.button>
      )}

      {/* Tips */}
      <GlassCard hover={false}>
        <h3 className="text-sm font-semibold mb-3">💡 Tips for better results</h3>
        <ul className="space-y-2 text-xs text-text-secondary">
          <li className="flex items-start gap-2"><span className="text-neon-blue">•</span> Use a clean, ATS-friendly single-column layout</li>
          <li className="flex items-start gap-2"><span className="text-neon-blue">•</span> Include contact info, summary, experience, education, and skills sections</li>
          <li className="flex items-start gap-2"><span className="text-neon-blue">•</span> Avoid images, tables, and text boxes — ATS systems can't read them</li>
          <li className="flex items-start gap-2"><span className="text-neon-blue">•</span> Save as PDF to preserve formatting</li>
        </ul>
      </GlassCard>
    </div>
  );
};

export default UploadResume;
