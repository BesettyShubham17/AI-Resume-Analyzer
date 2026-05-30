import mongoose from 'mongoose';

const analysisSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resume: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    required: true
  },
  overallScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  breakdown: {
    content: { type: Number, default: 0 },
    formatting: { type: Number, default: 0 },
    keywords: { type: Number, default: 0 },
    readability: { type: Number, default: 0 },
    impact: { type: Number, default: 0 }
  },
  strengths: [String],
  weaknesses: [String],
  industryFit: {
    type: String,
    default: 'General'
  },
  competitiveRanking: {
    type: String,
    default: 'Average'
  },
  improvementPriority: [{
    area: String,
    priority: { type: String, enum: ['high', 'medium', 'low'] },
    description: String
  }]
}, {
  timestamps: true
});

export default mongoose.model('Analysis', analysisSchema);
