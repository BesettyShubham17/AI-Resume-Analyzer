import mongoose from 'mongoose';

const suggestionSchema = new mongoose.Schema({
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
  type: {
    type: String,
    enum: ['bullet_point', 'grammar', 'action_verb', 'rewrite', 'general'],
    required: true
  },
  original: {
    type: String,
    default: ''
  },
  suggestion: {
    type: String,
    required: true
  },
  section: {
    type: String,
    default: 'general'
  },
  impact: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'medium'
  },
  applied: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

export default mongoose.model('Suggestion', suggestionSchema);
