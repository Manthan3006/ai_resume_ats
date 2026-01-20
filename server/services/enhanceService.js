const { GoogleGenerativeAI } = require('@google/generative-ai');

class EnhanceService {
  constructor() {
    this.genAI = null;
    this.model = null;
    this.initializeAI();
  }
  
  async initializeAI() {
    if (process.env.GEMINI_API_KEY) {
      try {
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        
        // Try different model names in order of preference
        const modelNames = ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-pro'];
        
        for (const modelName of modelNames) {
          try {
            this.model = this.genAI.getGenerativeModel({ model: modelName });
            // Test the model with a simple request
            await this.model.generateContent('Test');
            console.log(`Successfully initialized Gemini model: ${modelName}`);
            break;
          } catch (error) {
            console.log(`Model ${modelName} not available:`, error.message);
            this.model = null;
          }
        }
        
        if (!this.model) {
          console.log('No Gemini models available, using rule-based enhancement');
        }
      } catch (error) {
        console.error('Failed to initialize Gemini AI:', error.message);
        this.model = null;
      }
    } else {
      console.log('No Gemini API key provided, using rule-based enhancement');
    }
  }
  
  async enhanceResumeContent(resumeData, enhancementType = 'general', targetJob = '') {
    try {
      if (!this.model) {
        // Fallback to rule-based enhancement if no API
        return this.ruleBasedEnhancement(resumeData, enhancementType);
      }
      
      const prompt = this.buildEnhancementPrompt(resumeData, enhancementType, targetJob);
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const enhancedContent = response.text();
      
      return this.parseEnhancedContent(enhancedContent, resumeData);
    } catch (error) {
      console.error('AI Enhancement error:', error);
      // Fallback to rule-based enhancement
      return this.ruleBasedEnhancement(resumeData, enhancementType);
    }
  }
  
  buildEnhancementPrompt(resumeData, enhancementType, targetJob) {
    const resumeText = this.formatResumeForPrompt(resumeData);
    
    let prompt = `You are an expert resume writer and career coach. Please enhance the following resume content to make it more ATS-friendly and compelling.

Current Resume:
${resumeText}

Enhancement Type: ${enhancementType}
${targetJob ? `Target Job: ${targetJob}` : ''}

Please provide enhanced content in the following JSON format:
{
  "personalInfo": {
    "name": "enhanced name",
    "email": "email",
    "phone": "phone",
    "summary": "enhanced professional summary"
  },
  "experience": [
    {
      "company": "company name",
      "position": "enhanced position title",
      "duration": "duration",
      "details": "enhanced bullet points with quantified achievements"
    }
  ],
  "education": [
    {
      "institution": "institution",
      "degree": "enhanced degree description",
      "year": "year",
      "details": "relevant coursework or achievements"
    }
  ],
  "skills": ["enhanced skill list with relevant keywords"],
  "projects": [
    {
      "name": "project name",
      "description": "enhanced project description with impact",
      "technologies": ["tech stack"]
    }
  ],
  "certifications": [
    {
      "name": "certification name",
      "issuer": "issuer",
      "date": "date"
    }
  ]
}

Focus on:
- Using action verbs and quantified achievements
- Including relevant keywords for ATS optimization
- Improving clarity and impact
- Maintaining truthfulness while enhancing presentation`;

    return prompt;
  }
  
  formatResumeForPrompt(resumeData) {
    const sections = resumeData.sections;
    let text = '';
    
    if (sections.personalInfo) {
      text += `Personal Info: ${JSON.stringify(sections.personalInfo, null, 2)}\n\n`;
    }
    
    if (sections.experience?.length) {
      text += `Experience:\n${JSON.stringify(sections.experience, null, 2)}\n\n`;
    }
    
    if (sections.education?.length) {
      text += `Education:\n${JSON.stringify(sections.education, null, 2)}\n\n`;
    }
    
    if (sections.skills?.length) {
      text += `Skills: ${sections.skills.join(', ')}\n\n`;
    }
    
    if (sections.projects?.length) {
      text += `Projects:\n${JSON.stringify(sections.projects, null, 2)}\n\n`;
    }
    
    if (sections.certifications?.length) {
      text += `Certifications:\n${JSON.stringify(sections.certifications, null, 2)}\n\n`;
    }
    
    return text;
  }
  
  parseEnhancedContent(enhancedContent, originalData) {
    try {
      // Try to parse JSON response
      const jsonMatch = enhancedContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          sections: parsed,
          enhancedAt: new Date().toISOString(),
          source: 'ai'
        };
      }
    } catch (error) {
      console.error('Failed to parse AI response:', error);
    }
    
    // Fallback to rule-based enhancement
    return this.ruleBasedEnhancement(originalData, 'general');
  }
  
  ruleBasedEnhancement(resumeData, enhancementType) {
    const enhanced = JSON.parse(JSON.stringify(resumeData.sections));
    
    // Enhance experience descriptions
    if (enhanced.experience) {
      enhanced.experience = enhanced.experience.map(exp => ({
        ...exp,
        details: this.enhanceExperienceDetails(exp.details || exp.description || '')
      }));
    }
    
    // Enhance skills with keywords
    if (enhanced.skills) {
      enhanced.skills = this.enhanceSkills(enhanced.skills);
    }
    
    // Add professional summary if missing
    if (enhanced.personalInfo && !enhanced.personalInfo.summary) {
      enhanced.personalInfo.summary = this.generateSummary(resumeData);
    }
    
    return {
      sections: enhanced,
      enhancedAt: new Date().toISOString(),
      source: 'rule-based'
    };
  }
  
  enhanceExperienceDetails(details) {
    if (!details) return '';
    
    const actionVerbs = [
      'Developed', 'Implemented', 'Managed', 'Led', 'Created', 'Designed',
      'Optimized', 'Improved', 'Increased', 'Reduced', 'Achieved', 'Delivered'
    ];
    
    let enhanced = details;
    
    // Add action verbs if missing
    const sentences = enhanced.split(/[.\n]/).filter(s => s.trim());
    const enhancedSentences = sentences.map(sentence => {
      const trimmed = sentence.trim();
      if (trimmed && !actionVerbs.some(verb => trimmed.startsWith(verb))) {
        const randomVerb = actionVerbs[Math.floor(Math.random() * actionVerbs.length)];
        return `${randomVerb} ${trimmed.toLowerCase()}`;
      }
      return trimmed;
    });
    
    return enhancedSentences.join('. ') + '.';
  }
  
  enhanceSkills(skills) {
    const techKeywords = [
      'JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Git',
      'AWS', 'Docker', 'Kubernetes', 'MongoDB', 'PostgreSQL'
    ];
    
    const enhancedSkills = [...skills];
    
    // Add relevant tech keywords if not present
    techKeywords.forEach(keyword => {
      const hasKeyword = skills.some(skill => 
        skill.toLowerCase().includes(keyword.toLowerCase())
      );
      if (!hasKeyword && Math.random() > 0.7) {
        enhancedSkills.push(keyword);
      }
    });
    
    return [...new Set(enhancedSkills)]; // Remove duplicates
  }
  
  generateSummary(resumeData) {
    const experience = resumeData.sections.experience || [];
    const skills = resumeData.sections.skills || [];
    
    const yearsExp = experience.length > 0 ? `${experience.length}+` : '2+';
    const topSkills = skills.slice(0, 3).join(', ');
    
    return `Experienced professional with ${yearsExp} years in software development. Skilled in ${topSkills} with a proven track record of delivering high-quality solutions and driving business growth.`;
  }
  
  async enhanceSection(section, content, context = '') {
    try {
      if (!this.model) {
        return this.ruleBasedSectionEnhancement(section, content);
      }
      
      const prompt = `Enhance this ${section} section for a resume:
      
Current content: ${content}
Context: ${context}

Please provide an enhanced version that is:
- More impactful and professional
- ATS-optimized with relevant keywords
- Quantified where possible
- Action-oriented

Return only the enhanced content, no explanations.`;
      
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Section enhancement error:', error);
      return this.ruleBasedSectionEnhancement(section, content);
    }
  }
  
  ruleBasedSectionEnhancement(section, content) {
    switch (section) {
      case 'experience':
        return this.enhanceExperienceDetails(content);
      case 'skills':
        return content; // Skills are already enhanced in main function
      case 'summary':
        return content.length > 100 ? content : content + ' Proven track record of success and continuous learning.';
      default:
        return content;
    }
  }
}

module.exports = new EnhanceService();