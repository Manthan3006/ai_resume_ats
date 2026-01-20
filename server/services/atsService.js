const axios = require('axios');

class ATSService {
  constructor() {
    this.apiKey = process.env.ATS_API_KEY;
    this.appId = process.env.ATS_APP_ID;
    this.apiUrl = process.env.ATS_API_URL;
  }
  
  async calculateATSScore(resumeData, jobDescription = '') {
    try {
      // Always use internal scoring algorithm for now since external API has configuration issues
      console.log('Using internal ATS scoring algorithm');
      return this.calculateInternalScore(resumeData, jobDescription);
      
      // External API code commented out until configuration is resolved
      /*
      // If external ATS API is available, use it
      if (this.apiKey && this.apiUrl) {
        return await this.callApideck(resumeData, jobDescription);
      }
      
      // Fallback to internal scoring algorithm
      return this.calculateInternalScore(resumeData, jobDescription);
      */
    } catch (error) {
      console.error('ATS scoring error:', error);
      // Return internal score as fallback
      return this.calculateInternalScore(resumeData, jobDescription);
    }
  }
  
  async callApideck(resumeData, jobDescription) {
    try {
      // Format resume data for Apideck
      const resumeText = this.extractAllText(resumeData);
      
      // Create an applicant record in Apideck ATS
      const response = await axios.post(`${this.apiUrl}/ats/applicants`, {
        first_name: resumeData.sections.personalInfo?.name?.split(' ')[0] || 'John',
        last_name: resumeData.sections.personalInfo?.name?.split(' ').slice(1).join(' ') || 'Doe',
        email: resumeData.sections.personalInfo?.email || 'candidate@example.com',
        phone_number: resumeData.sections.personalInfo?.phone || '',
        resume_url: null, // We'll send resume content directly
        custom_fields: {
          resume_content: resumeText,
          job_description: jobDescription
        }
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'x-apideck-app-id': this.appId,
          'x-apideck-consumer-id': 'resume-builder-consumer',
          'Content-Type': 'application/json'
        }
      });
      
      // Parse Apideck response and convert to our format
      return this.parseApideckResponse(response.data);
    } catch (error) {
      console.error('Apideck API error:', error.response?.data || error.message);
      throw error;
    }
  }
  
  parseApideckResponse(apiResponse) {
    // Convert Apideck response to our standard format
    // This will depend on what Apideck actually returns
    // For now, using a mock structure
    return {
      overall: apiResponse.score || 75,
      breakdown: {
        formatting: apiResponse.formatting_score || 80,
        keywords: apiResponse.keyword_match || 70,
        structure: apiResponse.structure_score || 85,
        content: apiResponse.content_score || 75,
        readability: apiResponse.readability_score || 80
      },
      suggestions: apiResponse.suggestions || [
        'Improve keyword matching with job description',
        'Enhance professional summary section'
      ],
      source: 'apideck'
    };
  }
  
  calculateInternalScore(resumeData, jobDescription) {
    const scores = {
      formatting: this.scoreFormatting(resumeData),
      keywords: this.scoreKeywords(resumeData, jobDescription),
      structure: this.scoreStructure(resumeData),
      content: this.scoreContent(resumeData),
      readability: this.scoreReadability(resumeData)
    };
    
    const weights = {
      formatting: 0.2,
      keywords: 0.3,
      structure: 0.2,
      content: 0.2,
      readability: 0.1
    };
    
    const overall = Object.keys(scores).reduce((total, key) => {
      return total + (scores[key] * weights[key]);
    }, 0);
    
    return {
      overall: Math.round(overall),
      breakdown: scores,
      suggestions: this.generateSuggestions(scores),
      source: 'internal'
    };
  }
  
  scoreFormatting(resumeData) {
    let score = 100;
    const sections = resumeData.sections;
    
    // Check for required sections
    if (!sections.personalInfo?.name) score -= 20;
    if (!sections.personalInfo?.email) score -= 15;
    if (!sections.experience?.length) score -= 25;
    if (!sections.education?.length) score -= 15;
    if (!sections.skills?.length) score -= 10;
    
    return Math.max(0, score);
  }
  
  scoreKeywords(resumeData, jobDescription) {
    if (!jobDescription) return 70; // Default score if no job description
    
    const resumeText = this.extractAllText(resumeData).toLowerCase();
    const jobKeywords = this.extractKeywords(jobDescription.toLowerCase());
    
    const matchedKeywords = jobKeywords.filter(keyword => 
      resumeText.includes(keyword.toLowerCase())
    );
    
    const matchPercentage = (matchedKeywords.length / jobKeywords.length) * 100;
    return Math.min(100, matchPercentage);
  }
  
  scoreStructure(resumeData) {
    let score = 100;
    const sections = resumeData.sections;
    
    // Check section order and completeness
    const expectedSections = ['personalInfo', 'experience', 'education', 'skills'];
    const missingSections = expectedSections.filter(section => 
      !sections[section] || (Array.isArray(sections[section]) && sections[section].length === 0)
    );
    
    score -= missingSections.length * 15;
    
    return Math.max(0, score);
  }
  
  scoreContent(resumeData) {
    let score = 100;
    const sections = resumeData.sections;
    
    // Check content quality
    if (sections.experience) {
      sections.experience.forEach(exp => {
        if (!exp.details || exp.details.length < 50) score -= 10;
      });
    }
    
    if (sections.skills && sections.skills.length < 5) score -= 15;
    
    return Math.max(0, score);
  }
  
  scoreReadability(resumeData) {
    const text = this.extractAllText(resumeData);
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = text.split(/\s+/).filter(w => w.length > 0);
    
    if (sentences.length === 0 || words.length === 0) return 50;
    
    const avgWordsPerSentence = words.length / sentences.length;
    
    // Optimal range: 15-20 words per sentence
    let score = 100;
    if (avgWordsPerSentence < 10 || avgWordsPerSentence > 25) score -= 20;
    if (avgWordsPerSentence < 5 || avgWordsPerSentence > 30) score -= 40;
    
    return Math.max(0, score);
  }
  
  extractAllText(resumeData) {
    let text = '';
    const sections = resumeData.sections;
    
    if (sections.personalInfo) {
      text += Object.values(sections.personalInfo).join(' ') + ' ';
    }
    
    ['experience', 'education', 'projects', 'certifications'].forEach(sectionName => {
      if (sections[sectionName] && Array.isArray(sections[sectionName])) {
        sections[sectionName].forEach(item => {
          text += Object.values(item).join(' ') + ' ';
        });
      }
    });
    
    if (sections.skills && Array.isArray(sections.skills)) {
      text += sections.skills.join(' ') + ' ';
    }
    
    return text;
  }
  
  extractKeywords(jobDescription) {
    // Simple keyword extraction - can be enhanced with NLP
    const commonWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    const words = jobDescription.split(/\s+/)
      .map(word => word.replace(/[^\w]/g, '').toLowerCase())
      .filter(word => word.length > 3 && !commonWords.includes(word));
    
    // Return unique words
    return [...new Set(words)];
  }
  
  formatResumeForAPI(resumeData) {
    return {
      personalInfo: resumeData.sections.personalInfo,
      experience: resumeData.sections.experience,
      education: resumeData.sections.education,
      skills: resumeData.sections.skills,
      projects: resumeData.sections.projects,
      certifications: resumeData.sections.certifications
    };
  }
  
  generateSuggestions(scores) {
    const suggestions = [];
    
    if (scores.formatting < 80) {
      suggestions.push('Improve resume formatting and ensure all required sections are present');
    }
    
    if (scores.keywords < 70) {
      suggestions.push('Include more relevant keywords from the job description');
    }
    
    if (scores.structure < 80) {
      suggestions.push('Reorganize resume sections in a more logical order');
    }
    
    if (scores.content < 70) {
      suggestions.push('Add more detailed descriptions to your experience and achievements');
    }
    
    if (scores.readability < 70) {
      suggestions.push('Improve sentence structure and readability');
    }
    
    return suggestions;
  }
  
  async getOptimizationSuggestions(resumeData, atsScore) {
    const suggestions = [];
    
    if (atsScore.overall < 70) {
      suggestions.push({
        type: 'critical',
        message: 'Your resume needs significant improvements to pass ATS screening',
        actions: ['Add missing sections', 'Include more relevant keywords', 'Improve formatting']
      });
    }
    
    if (atsScore.breakdown.keywords < 60) {
      suggestions.push({
        type: 'warning',
        message: 'Low keyword match with job requirements',
        actions: ['Review job description', 'Add relevant technical skills', 'Use industry terminology']
      });
    }
    
    return suggestions;
  }
  
  // Test Apideck connection
  async testApideckConnection() {
    if (!this.apiKey || !this.apiUrl) {
      return { success: false, message: 'API credentials not configured' };
    }
    
    console.log('Testing Apideck connection...');
    
    try {
      // Test the vault API first (this works)
      const vaultResponse = await axios.get(`https://unify.apideck.com/vault/connections`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'x-apideck-app-id': this.appId,
          'x-apideck-consumer-id': 'resume-builder-consumer',
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Vault API test successful:', vaultResponse.status);
      
      // Try ATS API
      try {
        const atsResponse = await axios.get(`${this.apiUrl}/ats/applicants`, {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'x-apideck-app-id': this.appId,
            'x-apideck-consumer-id': 'resume-builder-consumer',
            'Content-Type': 'application/json'
          },
          params: { limit: 1 }
        });
        
        return { 
          success: true, 
          message: 'Apideck ATS connection successful',
          data: atsResponse.data 
        };
        
      } catch (atsError) {
        return {
          success: false,
          message: 'Vault API works but ATS API is not configured',
          error: atsError.response?.data,
          statusCode: atsError.response?.status,
          suggestion: 'The API credentials are valid, but the ATS service needs to be configured in your Apideck dashboard. For now, the system will use the internal ATS scoring algorithm.',
          vaultWorking: true
        };
      }
      
    } catch (error) {
      return { 
        success: false, 
        message: `Authentication failed: ${error.response?.data?.message || 'Invalid API credentials'}`,
        error: error.response?.data,
        statusCode: error.response?.status,
        suggestion: 'Please verify your API key and App ID are correct in your Apideck dashboard.'
      };
    }
  }
}

module.exports = new ATSService();