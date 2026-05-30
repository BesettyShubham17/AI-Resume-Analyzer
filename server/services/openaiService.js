import OpenAI from 'openai';

const getOpenAIClient = () => {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-your-openai-api-key-here') {
    return null;
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

// Analyze resume text with AI
export const analyzeResumeWithAI = async (resumeText) => {
  const openai = getOpenAIClient();
  
  // If no API key, use intelligent fallback analysis
  if (!openai) {
    return generateFallbackAnalysis(resumeText);
  }

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are an expert resume analyzer and ATS specialist. Analyze the resume and return a JSON object with:
          {
            "atsScore": number (0-100),
            "strengths": ["string"],
            "weaknesses": ["string"],
            "skills": { "technical": ["string"], "soft": ["string"], "missing": ["string"] },
            "keywords": { "found": ["string"], "missing": ["string"] },
            "formatting": { "score": number, "issues": ["string"], "suggestions": ["string"] },
            "readability": { "score": number, "level": "string" },
            "sections": { "hasContact": boolean, "hasSummary": boolean, "hasExperience": boolean, "hasEducation": boolean, "hasSkills": boolean, "hasProjects": boolean },
            "suggestions": [{ "type": "bullet_point|grammar|action_verb|rewrite|general", "original": "string", "suggestion": "string", "section": "string", "impact": "high|medium|low" }],
            "breakdown": { "content": number, "formatting": number, "keywords": number, "readability": number, "impact": number }
          }`
        },
        {
          role: 'user',
          content: `Analyze this resume:\n\n${resumeText}`
        }
      ],
      temperature: 0.3,
      max_tokens: 3000
    });

    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return generateFallbackAnalysis(resumeText);
  } catch (error) {
    console.error('OpenAI API Error:', error.message);
    return generateFallbackAnalysis(resumeText);
  }
};

// Generate job match analysis
export const analyzeJobMatch = async (resumeText, jobDescription) => {
  const openai = getOpenAIClient();
  
  if (!openai) {
    return generateFallbackJobMatch(resumeText, jobDescription);
  }

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are a job matching expert. Compare the resume with the job description and return JSON:
          {
            "matchScore": number (0-100),
            "matchingSkills": ["string"],
            "missingRequirements": ["string"],
            "recommendations": ["string"],
            "suggestedRoles": ["string"],
            "fitLevel": "Excellent|Good|Fair|Poor"
          }`
        },
        {
          role: 'user',
          content: `Resume:\n${resumeText}\n\nJob Description:\n${jobDescription}`
        }
      ],
      temperature: 0.3,
      max_tokens: 2000
    });

    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return generateFallbackJobMatch(resumeText, jobDescription);
  } catch (error) {
    console.error('OpenAI Job Match Error:', error.message);
    return generateFallbackJobMatch(resumeText, jobDescription);
  }
};

// AI Chatbot response
export const getChatResponse = async (message, resumeContext) => {
  const openai = getOpenAIClient();
  
  if (!openai) {
    return getFallbackChatResponse(message);
  }

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are an AI career advisor assistant for the AI Resume Analyzer Resume Analyzer platform. Help users improve their resumes, understand ATS systems, and provide career advice. Be concise and actionable. ${resumeContext ? `The user's resume context: ${resumeContext}` : ''}`
        },
        { role: 'user', content: message }
      ],
      temperature: 0.7,
      max_tokens: 500
    });
    return response.choices[0].message.content;
  } catch (error) {
    return getFallbackChatResponse(message);
  }
};

// ========== FALLBACK ANALYSIS (works without OpenAI key) ==========

function generateFallbackAnalysis(text) {
  const wordCount = text.split(/\s+/).length;
  const lines = text.split('\n').filter(l => l.trim());
  const lowerText = text.toLowerCase();

  // Detect sections
  const sections = {
    hasContact: /email|phone|linkedin|github|address|\@/.test(lowerText),
    hasSummary: /summary|objective|profile|about/.test(lowerText),
    hasExperience: /experience|work history|employment|position/.test(lowerText),
    hasEducation: /education|university|degree|bachelor|master|college/.test(lowerText),
    hasSkills: /skills|technologies|proficiencies|competencies/.test(lowerText),
    hasProjects: /project|portfolio|built|developed|created/.test(lowerText)
  };

  // Extract skills
  const techSkillsList = ['javascript', 'typescript', 'python', 'java', 'c++', 'react', 'angular', 'vue', 'node.js', 'express', 'mongodb', 'sql', 'postgresql', 'mysql', 'redis', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'git', 'linux', 'html', 'css', 'tailwind', 'graphql', 'rest api', 'ci/cd', 'agile', 'scrum', 'figma', 'photoshop', 'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'nextjs', 'next.js', 'django', 'flask', 'spring', 'rust', 'go', 'swift', 'kotlin', 'firebase', 'supabase'];
  const softSkillsList = ['leadership', 'communication', 'teamwork', 'problem solving', 'analytical', 'creative', 'detail-oriented', 'organized', 'adaptable', 'collaborative', 'innovative', 'self-motivated', 'time management', 'critical thinking', 'project management'];
  
  const technicalSkills = techSkillsList.filter(s => lowerText.includes(s));
  const softSkills = softSkillsList.filter(s => lowerText.includes(s));
  
  const missingSkills = ['Docker', 'CI/CD', 'Cloud Services', 'Testing', 'Agile/Scrum'].filter(s => !lowerText.includes(s.toLowerCase()));

  // Action verbs check
  const actionVerbs = ['achieved', 'built', 'created', 'delivered', 'engineered', 'implemented', 'improved', 'increased', 'launched', 'led', 'managed', 'optimized', 'reduced', 'spearheaded', 'designed', 'developed'];
  const foundVerbs = actionVerbs.filter(v => lowerText.includes(v));

  // ATS keywords
  const atsKeywords = ['results', 'metrics', 'quantified', 'impact', 'achievement', 'lead', 'team', 'revenue', 'growth', 'optimization', 'performance', 'scalable', 'architecture'];
  const foundKeywords = atsKeywords.filter(k => lowerText.includes(k));
  const missingKeywords = atsKeywords.filter(k => !lowerText.includes(k));

  // Calculate scores
  const sectionScore = Object.values(sections).filter(Boolean).length;
  const contentScore = Math.min(95, Math.round((wordCount / 600) * 50 + (sectionScore / 6) * 50));
  const formattingScore = Math.min(95, Math.round((sectionScore / 6) * 60 + (lines.length > 20 ? 30 : lines.length * 1.5) + 5));
  const keywordScore = Math.min(95, Math.round((foundKeywords.length / atsKeywords.length) * 80 + (technicalSkills.length > 3 ? 15 : technicalSkills.length * 5)));
  const readabilityScore = Math.min(95, Math.round(wordCount > 200 && wordCount < 800 ? 85 : wordCount > 100 ? 65 : 45));
  const impactScore = Math.min(95, Math.round((foundVerbs.length / 5) * 50 + (foundKeywords.length > 3 ? 40 : foundKeywords.length * 10)));

  const atsScore = Math.min(95, Math.round((contentScore * 0.25 + formattingScore * 0.2 + keywordScore * 0.25 + readabilityScore * 0.15 + impactScore * 0.15)));

  const strengths = [];
  const weaknesses = [];

  if (sections.hasExperience) strengths.push('Work experience section is present');
  else weaknesses.push('Missing work experience section');
  if (sections.hasEducation) strengths.push('Education section included');
  else weaknesses.push('Missing education section');
  if (sections.hasSkills) strengths.push('Skills section is well-defined');
  else weaknesses.push('Add a dedicated skills section');
  if (technicalSkills.length > 3) strengths.push(`Strong technical skills listed (${technicalSkills.length} found)`);
  if (foundVerbs.length > 3) strengths.push('Good use of action verbs');
  else weaknesses.push('Use more action verbs (achieved, built, led, etc.)');
  if (sections.hasContact) strengths.push('Contact information is present');
  else weaknesses.push('Add contact information (email, phone, LinkedIn)');
  if (wordCount < 200) weaknesses.push('Resume is too short — add more detail');
  if (wordCount > 1000) weaknesses.push('Resume may be too long — consider condensing');
  if (!sections.hasSummary) weaknesses.push('Add a professional summary section');
  if (!sections.hasProjects) weaknesses.push('Consider adding a projects section');

  const suggestions = [
    { type: 'general', original: '', suggestion: 'Add quantifiable metrics to your achievements (e.g., "Increased revenue by 25%")', section: 'experience', impact: 'high' },
    { type: 'action_verb', original: '', suggestion: 'Start bullet points with strong action verbs like "Spearheaded", "Engineered", "Optimized"', section: 'experience', impact: 'high' },
    { type: 'general', original: '', suggestion: 'Tailor your resume keywords to match specific job descriptions', section: 'general', impact: 'high' },
    { type: 'bullet_point', original: '', suggestion: 'Keep bullet points concise (1-2 lines) and focused on impact', section: 'experience', impact: 'medium' },
    { type: 'grammar', original: '', suggestion: 'Ensure consistent tense usage — past tense for previous roles, present for current', section: 'general', impact: 'medium' },
    { type: 'rewrite', original: '', suggestion: 'Add a compelling professional summary that highlights your unique value proposition', section: 'summary', impact: 'high' },
    { type: 'general', original: '', suggestion: 'Include links to your portfolio, GitHub, or LinkedIn profile', section: 'contact', impact: 'medium' },
    { type: 'action_verb', original: '', suggestion: 'Replace passive phrases like "Responsible for" with active verbs like "Managed" or "Led"', section: 'experience', impact: 'high' }
  ];

  return {
    atsScore,
    strengths,
    weaknesses,
    skills: {
      technical: technicalSkills.length > 0 ? technicalSkills : ['JavaScript', 'HTML', 'CSS'],
      soft: softSkills.length > 0 ? softSkills : ['Communication', 'Teamwork'],
      missing: missingSkills
    },
    keywords: {
      found: foundKeywords.length > 0 ? foundKeywords : ['development', 'team'],
      missing: missingKeywords
    },
    formatting: {
      score: formattingScore,
      issues: weaknesses.filter(w => w.includes('section')),
      suggestions: ['Use consistent formatting throughout', 'Ensure proper section headers', 'Keep to 1-2 pages']
    },
    readability: {
      score: readabilityScore,
      level: readabilityScore > 75 ? 'Good' : readabilityScore > 50 ? 'Average' : 'Needs Improvement'
    },
    sections,
    suggestions,
    breakdown: {
      content: contentScore,
      formatting: formattingScore,
      keywords: keywordScore,
      readability: readabilityScore,
      impact: impactScore
    }
  };
}

function generateFallbackJobMatch(resumeText, jobDescription) {
  const lowerResume = resumeText.toLowerCase();
  const lowerJob = jobDescription.toLowerCase();
  
  // Extract key terms from job description
  const jobWords = lowerJob.split(/\W+/).filter(w => w.length > 3);
  const uniqueJobTerms = [...new Set(jobWords)];
  
  const matchingTerms = uniqueJobTerms.filter(t => lowerResume.includes(t));
  const matchScore = Math.min(92, Math.round((matchingTerms.length / Math.max(uniqueJobTerms.length, 1)) * 100));

  return {
    matchScore,
    matchingSkills: matchingTerms.slice(0, 10),
    missingRequirements: uniqueJobTerms.filter(t => !lowerResume.includes(t)).slice(0, 8),
    recommendations: [
      'Add keywords from the job description to your resume',
      'Highlight relevant experience that matches the role requirements',
      'Quantify your achievements with metrics relevant to this position',
      'Tailor your professional summary to this specific role'
    ],
    suggestedRoles: ['Software Engineer', 'Full Stack Developer', 'Frontend Developer', 'Backend Engineer'],
    fitLevel: matchScore > 75 ? 'Excellent' : matchScore > 50 ? 'Good' : matchScore > 30 ? 'Fair' : 'Poor'
  };
}

function getFallbackChatResponse(message) {
  const lower = message.toLowerCase();
  
  if (lower.includes('ats') || lower.includes('score')) {
    return "ATS (Applicant Tracking System) scores measure how well your resume matches job requirements. To improve yours: use standard section headers, include relevant keywords, avoid images/tables, and use a clean single-column layout. Most ATS systems scan for exact keyword matches, so tailor your resume for each application.";
  }
  if (lower.includes('skill') || lower.includes('keyword')) {
    return "Focus on including both hard skills (programming languages, tools, frameworks) and soft skills (leadership, communication). Match your skills to the job description. Use industry-standard terminology and include certifications where relevant.";
  }
  if (lower.includes('format') || lower.includes('layout')) {
    return "For ATS-friendly formatting: use a single-column layout, standard fonts (Arial, Calibri, Times New Roman), clear section headers, and bullet points. Avoid tables, text boxes, headers/footers, and graphics. Save as PDF unless the job posting specifies otherwise.";
  }
  if (lower.includes('experience') || lower.includes('work')) {
    return "Structure your experience section with: Company Name, Job Title, Dates, and 3-5 bullet points per role. Start each bullet with an action verb and include quantifiable results. Use the STAR method (Situation, Task, Action, Result) to craft impactful descriptions.";
  }
  return "I'm your AI career advisor! I can help with resume optimization, ATS scoring, keyword analysis, formatting tips, and career guidance. Try asking about specific sections of your resume or how to improve your ATS score.";
}
