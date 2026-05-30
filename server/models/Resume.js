import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  extractedText: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['uploaded', 'processing', 'analyzed', 'failed'],
    default: 'uploaded'
  },
  atsScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  skills: {
    technical: [String],
    soft: [String],
    missing: [String]
  },
  keywords: {
    found: [String],
    missing: [String],
    density: { type: Number, default: 0 }
  },
  formatting: {
    score: { type: Number, default: 0 },
    issues: [String],
    suggestions: [String]
  },
  readability: {
    score: { type: Number, default: 0 },
    level: { type: String, default: 'Average' }
  },
  sections: {
    hasContact: { type: Boolean, default: false },
    hasSummary: { type: Boolean, default: false },
    hasExperience: { type: Boolean, default: false },
    hasEducation: { type: Boolean, default: false },
    hasSkills: { type: Boolean, default: false },
    hasProjects: { type: Boolean, default: false }
  }
}, {
  timestamps: true
});

export default mongoose.model('Resume', resumeSchema);
