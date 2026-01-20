const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

class ParseService {
  async parseResumeFile(filePath, mimetype) {
    try {
      console.log('Parsing resume file:', filePath, 'with mimetype:', mimetype);
      
      let extractedText = '';
      
      if (mimetype === 'application/pdf') {
        extractedText = await this.parsePDF(filePath);
      } else if (mimetype.includes('word')) {
        extractedText = await this.parseWord(filePath);
      } else {
        throw new Error(`Unsupported file type: ${mimetype}`);
      }
      
      console.log('Successfully extracted text, length:', extractedText.length);
      
      return this.extractResumeData(extractedText);
    } catch (error) {
      console.error('Parse service error:', error.message);
      console.error('Stack trace:', error.stack);
      throw error;
    }
  }
  
  async parsePDF(filePath) {
    // Ensure we have the correct absolute path
    const absolutePath = path.isAbsolute(filePath) 
      ? filePath 
      : path.join(__dirname, '../../', filePath);
    
    console.log('Attempting to parse PDF at:', absolutePath);
    
    if (!fs.existsSync(absolutePath)) {
      throw new Error(`PDF file not found at: ${absolutePath}`);
    }
    
    const dataBuffer = fs.readFileSync(absolutePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  }
  
  async parseWord(filePath) {
    // Ensure we have the correct absolute path
    const absolutePath = path.isAbsolute(filePath) 
      ? filePath 
      : path.join(__dirname, '../../', filePath);
    
    console.log('Attempting to parse Word document at:', absolutePath);
    
    if (!fs.existsSync(absolutePath)) {
      throw new Error(`Word document not found at: ${absolutePath}`);
    }
    
    const result = await mammoth.extractRawText({ path: absolutePath });
    return result.value;
  }
  
  extractResumeData(text) {
    // Basic text parsing logic - can be enhanced with NLP
    const sections = {
      personalInfo: this.extractPersonalInfo(text),
      education: this.extractEducation(text),
      experience: this.extractExperience(text),
      skills: this.extractSkills(text),
      projects: this.extractProjects(text),
      certifications: this.extractCertifications(text)
    };
    
    return {
      rawText: text,
      sections,
      extractedAt: new Date().toISOString()
    };
  }
  
  extractPersonalInfo(text) {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
    const phoneRegex = /(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
    
    const email = text.match(emailRegex)?.[0] || '';
    const phone = text.match(phoneRegex)?.[0] || '';
    
    // Extract name (first few words before email/phone)
    const lines = text.split('\n').filter(line => line.trim());
    const name = lines[0]?.trim() || '';
    
    return { name, email, phone };
  }
  
  extractEducation(text) {
    const educationKeywords = ['education', 'degree', 'university', 'college', 'bachelor', 'master', 'phd'];
    const sections = this.findSections(text, educationKeywords);
    return sections.map(section => ({ institution: '', degree: '', year: '', details: section }));
  }
  
  extractExperience(text) {
    const experienceKeywords = ['experience', 'work', 'employment', 'career', 'position'];
    const sections = this.findSections(text, experienceKeywords);
    return sections.map(section => ({ company: '', position: '', duration: '', details: section }));
  }
  
  extractSkills(text) {
    const skillsKeywords = ['skills', 'technologies', 'tools', 'programming'];
    const sections = this.findSections(text, skillsKeywords);
    return sections.join(' ').split(/[,\n]/).map(skill => skill.trim()).filter(Boolean);
  }
  
  extractProjects(text) {
    const projectKeywords = ['projects', 'portfolio', 'work samples'];
    const sections = this.findSections(text, projectKeywords);
    return sections.map(section => ({ name: '', description: section, technologies: [] }));
  }
  
  extractCertifications(text) {
    const certKeywords = ['certifications', 'certificates', 'awards', 'achievements'];
    const sections = this.findSections(text, certKeywords);
    return sections.map(section => ({ name: section, issuer: '', date: '' }));
  }
  
  findSections(text, keywords) {
    const lines = text.split('\n');
    const sections = [];
    let currentSection = '';
    let inSection = false;
    
    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      const isKeywordLine = keywords.some(keyword => lowerLine.includes(keyword));
      
      if (isKeywordLine) {
        if (currentSection) sections.push(currentSection.trim());
        currentSection = '';
        inSection = true;
      } else if (inSection) {
        currentSection += line + '\n';
      }
    }
    
    if (currentSection) sections.push(currentSection.trim());
    return sections;
  }
  
  structureManualData(data) {
    return {
      sections: {
        personalInfo: data.personalInfo || {},
        education: data.education || [],
        experience: data.experience || [],
        skills: data.skills || [],
        projects: data.projects || [],
        certifications: data.certifications || []
      },
      enteredAt: new Date().toISOString()
    };
  }
}

module.exports = new ParseService();