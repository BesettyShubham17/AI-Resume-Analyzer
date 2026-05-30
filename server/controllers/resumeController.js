import Resume from '../models/Resume.js';
import Analysis from '../models/Analysis.js';
import Suggestion from '../models/Suggestion.js';
import User from '../models/User.js';
import { extractTextFromPDF } from '../services/pdfService.js';
import { analyzeResumeWithAI, analyzeJobMatch, getChatResponse } from '../services/openaiService.js';

// @desc    Upload and analyze resume
// @route   POST /api/resume/upload
export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please upload a PDF file' 
      });
    }

    // Create resume record
    const resume = await Resume.create({
      user: req.user._id,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      status: 'processing'
    });

    // Extract text from PDF
    let extractedText;
    try {
      extractedText = await extractTextFromPDF(req.file.path);
    } catch (err) {
      resume.status = 'failed';
      await resume.save();
      return res.status(400).json({ 
        success: false, 
        message: 'Failed to parse PDF. Please ensure it\'s a valid PDF file.' 
      });
    }

    resume.extractedText = extractedText;

    // Analyze with AI
    const analysis = await analyzeResumeWithAI(extractedText);

    // Update resume with analysis results
    resume.atsScore = analysis.atsScore;
    resume.skills = analysis.skills;
    resume.keywords = { 
      found: analysis.keywords.found, 
      missing: analysis.keywords.missing,
      density: Math.round((analysis.keywords.found.length / (analysis.keywords.found.length + analysis.keywords.missing.length)) * 100) || 0
    };
    resume.formatting = analysis.formatting;
    resume.readability = analysis.readability;
    resume.sections = analysis.sections;
    resume.status = 'analyzed';
    await resume.save();

    // Create analysis record
    const analysisRecord = await Analysis.create({
      user: req.user._id,
      resume: resume._id,
      overallScore: analysis.atsScore,
      breakdown: analysis.breakdown,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses
    });

    // Create suggestion records
    if (analysis.suggestions && analysis.suggestions.length > 0) {
      const suggestions = analysis.suggestions.map(s => ({
        user: req.user._id,
        resume: resume._id,
        type: s.type,
        original: s.original,
        suggestion: s.suggestion,
        section: s.section,
        impact: s.impact
      }));
      await Suggestion.insertMany(suggestions);
    }

    // Update user resume count
    await User.findByIdAndUpdate(req.user._id, { 
      $inc: { resumeCount: 1 },
      $set: { profileCompletion: Math.min(100, req.user.profileCompletion + 20) }
    });

    res.status(201).json({
      success: true,
      resume: {
        _id: resume._id,
        originalName: resume.originalName,
        atsScore: resume.atsScore,
        status: resume.status,
        createdAt: resume.createdAt
      },
      analysis: analysisRecord
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Get all resumes for user
// @route   GET /api/resume
export const getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user._id })
      .select('-extractedText')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, resumes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single resume with full analysis
// @route   GET /api/resume/:id
export const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!resume) {
      return res.status(404).json({ 
        success: false, 
        message: 'Resume not found' 
      });
    }

    const analysis = await Analysis.findOne({ resume: resume._id });
    const suggestions = await Suggestion.find({ resume: resume._id });

    res.json({ 
      success: true, 
      resume, 
      analysis, 
      suggestions 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete resume
// @route   DELETE /api/resume/:id
export const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!resume) {
      return res.status(404).json({ 
        success: false, 
        message: 'Resume not found' 
      });
    }

    await Analysis.deleteMany({ resume: resume._id });
    await Suggestion.deleteMany({ resume: resume._id });
    await User.findByIdAndUpdate(req.user._id, { $inc: { resumeCount: -1 } });

    res.json({ success: true, message: 'Resume deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get ATS analysis for a resume
// @route   GET /api/resume/:id/analysis
export const getAnalysis = async (req, res) => {
  try {
    const analysis = await Analysis.findOne({ 
      resume: req.params.id, 
      user: req.user._id 
    });
    
    const resume = await Resume.findById(req.params.id);
    
    if (!analysis || !resume) {
      return res.status(404).json({ 
        success: false, 
        message: 'Analysis not found' 
      });
    }

    res.json({ 
      success: true, 
      analysis, 
      resume: {
        atsScore: resume.atsScore,
        keywords: resume.keywords,
        formatting: resume.formatting,
        readability: resume.readability,
        sections: resume.sections,
        skills: resume.skills
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get suggestions for a resume
// @route   GET /api/resume/:id/suggestions
export const getSuggestions = async (req, res) => {
  try {
    const suggestions = await Suggestion.find({ 
      resume: req.params.id, 
      user: req.user._id 
    }).sort({ impact: 1 });

    res.json({ success: true, suggestions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Job match analysis
// @route   POST /api/resume/:id/job-match
export const jobMatch = async (req, res) => {
  try {
    const { jobDescription } = req.body;
    
    if (!jobDescription) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide a job description' 
      });
    }

    const resume = await Resume.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!resume) {
      return res.status(404).json({ 
        success: false, 
        message: 'Resume not found' 
      });
    }

    const matchResult = await analyzeJobMatch(resume.extractedText, jobDescription);
    
    res.json({ success: true, match: matchResult });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    AI Chat
// @route   POST /api/resume/chat
export const chat = async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide a message' 
      });
    }

    // Get latest resume for context
    const latestResume = await Resume.findOne({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('extractedText atsScore');

    const context = latestResume 
      ? `ATS Score: ${latestResume.atsScore}. Resume excerpt: ${latestResume.extractedText?.substring(0, 500)}` 
      : '';

    const response = await getChatResponse(message, context);
    
    res.json({ success: true, response });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/resume/dashboard/stats
export const getDashboardStats = async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user._id }).sort({ createdAt: -1 });
    const latestResume = resumes[0];
    const user = await User.findById(req.user._id);

    const stats = {
      totalResumes: resumes.length,
      averageScore: resumes.length > 0 
        ? Math.round(resumes.reduce((acc, r) => acc + r.atsScore, 0) / resumes.length) 
        : 0,
      latestScore: latestResume?.atsScore || 0,
      profileCompletion: user.profileCompletion,
      resumeHistory: resumes.slice(0, 5).map(r => ({
        _id: r._id,
        name: r.originalName,
        score: r.atsScore,
        status: r.status,
        date: r.createdAt
      })),
      latestResume: latestResume ? {
        _id: latestResume._id,
        skills: latestResume.skills,
        keywords: latestResume.keywords,
        formatting: latestResume.formatting,
        readability: latestResume.readability,
        sections: latestResume.sections
      } : null
    };

    // Get latest analysis breakdown
    if (latestResume) {
      const analysis = await Analysis.findOne({ resume: latestResume._id });
      if (analysis) {
        stats.breakdown = analysis.breakdown;
        stats.strengths = analysis.strengths;
        stats.weaknesses = analysis.weaknesses;
      }
    }

    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
