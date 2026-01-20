const fs = require('fs');
const path = require('path');

class TemplateService {
  constructor() {
    this.templatesDir = path.join(__dirname, '../../templates');
    this.templates = this.initializeTemplates();
  }
  
  initializeTemplates() {
    return {
      modern: {
        id: 'modern',
        name: 'Modern Professional',
        description: 'Clean, modern design with blue accents',
        category: 'professional',
        preview: '/templates/previews/modern.png',
        features: ['ATS-friendly', 'Clean layout', 'Modern typography'],
        colors: {
          primary: '#3498db',
          secondary: '#2c3e50',
          accent: '#e74c3c'
        }
      },
      classic: {
        id: 'classic',
        name: 'Classic Professional',
        description: 'Traditional resume format with professional styling',
        category: 'traditional',
        preview: '/templates/previews/classic.png',
        features: ['Traditional format', 'Professional', 'Conservative'],
        colors: {
          primary: '#2c3e50',
          secondary: '#34495e',
          accent: '#7f8c8d'
        }
      },
      creative: {
        id: 'creative',
        name: 'Creative Design',
        description: 'Eye-catching design for creative professionals',
        category: 'creative',
        preview: '/templates/previews/creative.png',
        features: ['Creative layout', 'Visual appeal', 'Unique design'],
        colors: {
          primary: '#e74c3c',
          secondary: '#9b59b6',
          accent: '#f39c12'
        }
      },
      minimal: {
        id: 'minimal',
        name: 'Minimal Clean',
        description: 'Minimalist design focusing on content',
        category: 'minimal',
        preview: '/templates/previews/minimal.png',
        features: ['Minimalist', 'Content-focused', 'Clean lines'],
        colors: {
          primary: '#2c3e50',
          secondary: '#95a5a6',
          accent: '#3498db'
        }
      },
      executive: {
        id: 'executive',
        name: 'Executive Level',
        description: 'Premium design for senior professionals',
        category: 'executive',
        preview: '/templates/previews/executive.png',
        features: ['Executive style', 'Premium look', 'Leadership focused'],
        colors: {
          primary: '#1a252f',
          secondary: '#2c3e50',
          accent: '#d4af37'
        }
      }
    };
  }
  
  async getAllTemplates() {
    return Object.values(this.templates);
  }
  
  async getTemplate(id) {
    return this.templates[id] || null;
  }
  
  async getTemplatesByCategory(category) {
    return Object.values(this.templates).filter(template => 
      template.category === category
    );
  }
  
  async generatePreview(templateId, sampleData = null) {
    const template = this.templates[templateId];
    if (!template) {
      throw new Error('Template not found');
    }
    
    const data = sampleData || this.getSampleData();
    
    // Generate HTML preview
    const html = this.generatePreviewHTML(template, data);
    
    return {
      templateId,
      html,
      css: this.getTemplateCSS(templateId),
      generatedAt: new Date().toISOString()
    };
  }
  
  generatePreviewHTML(template, data) {
    const { colors } = template;
    
    return `
    <div class="resume-preview" data-template="${template.id}">
      <div class="header" style="border-bottom-color: ${colors.primary}">
        <h1 style="color: ${colors.primary}">${data.personalInfo.name}</h1>
        <div class="contact">
          ${data.personalInfo.email} | ${data.personalInfo.phone}
        </div>
        ${data.personalInfo.summary ? `
          <div class="summary">
            <h2 style="color: ${colors.secondary}">Professional Summary</h2>
            <p>${data.personalInfo.summary}</p>
          </div>
        ` : ''}
      </div>
      
      <div class="section">
        <h2 style="color: ${colors.primary}; border-bottom-color: ${colors.accent}">
          Professional Experience
        </h2>
        ${data.experience.map(exp => `
          <div class="experience-item">
            <div class="job-header">
              <h3 style="color: ${colors.secondary}">${exp.position}</h3>
              <span class="company" style="color: ${colors.accent}">${exp.company}</span>
              <span class="duration">${exp.duration}</span>
            </div>
            <p class="details">${exp.details}</p>
          </div>
        `).join('')}
      </div>
      
      <div class="section">
        <h2 style="color: ${colors.primary}; border-bottom-color: ${colors.accent}">
          Education
        </h2>
        ${data.education.map(edu => `
          <div class="education-item">
            <h3 style="color: ${colors.secondary}">${edu.degree}</h3>
            <span class="institution" style="color: ${colors.accent}">${edu.institution}</span>
            <span class="year">${edu.year}</span>
          </div>
        `).join('')}
      </div>
      
      <div class="section">
        <h2 style="color: ${colors.primary}; border-bottom-color: ${colors.accent}">
          Technical Skills
        </h2>
        <div class="skills" style="border-left-color: ${colors.accent}">
          ${data.skills.join(', ')}
        </div>
      </div>
    </div>
    `;
  }
  
  getTemplateCSS(templateId) {
    const baseCSS = `
      .resume-preview {
        font-family: 'Arial', sans-serif;
        line-height: 1.6;
        color: #333;
        max-width: 800px;
        margin: 0 auto;
        padding: 20px;
        background: white;
        box-shadow: 0 0 10px rgba(0,0,0,0.1);
      }
      
      .header {
        text-align: center;
        border-bottom: 2px solid;
        padding-bottom: 20px;
        margin-bottom: 30px;
      }
      
      .header h1 {
        font-size: 28px;
        margin: 0 0 10px 0;
        font-weight: bold;
      }
      
      .contact {
        font-size: 14px;
        color: #666;
        margin-bottom: 20px;
      }
      
      .summary {
        text-align: left;
        margin-top: 20px;
      }
      
      .summary h2 {
        font-size: 16px;
        border-bottom: 1px solid #eee;
        padding-bottom: 5px;
        margin-bottom: 10px;
      }
      
      .section {
        margin-bottom: 30px;
      }
      
      .section h2 {
        font-size: 18px;
        border-bottom: 2px solid;
        padding-bottom: 5px;
        margin-bottom: 15px;
        font-weight: bold;
      }
      
      .experience-item, .education-item {
        margin-bottom: 20px;
      }
      
      .job-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 5px;
        flex-wrap: wrap;
      }
      
      .job-header h3 {
        margin: 0;
        font-size: 16px;
        font-weight: bold;
      }
      
      .company, .institution {
        font-weight: bold;
        font-size: 14px;
      }
      
      .duration, .year {
        font-style: italic;
        color: #666;
        font-size: 14px;
      }
      
      .details {
        margin: 10px 0;
        text-align: justify;
        font-size: 14px;
      }
      
      .skills {
        background: #f8f9fa;
        padding: 15px;
        border-radius: 5px;
        border-left: 4px solid;
        font-size: 14px;
      }
    `;
    
    // Add template-specific styles
    const template = this.templates[templateId];
    if (!template) return baseCSS;
    
    switch (templateId) {
      case 'modern':
        return baseCSS + `
          .resume-preview {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          }
          .header h1 {
            font-weight: 300;
            letter-spacing: 1px;
          }
          .section h2 {
            text-transform: uppercase;
            font-size: 16px;
            letter-spacing: 1px;
          }
        `;
      case 'creative':
        return baseCSS + `
          .resume-preview {
            font-family: 'Georgia', serif;
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border-radius: 10px 10px 0 0;
            margin: -20px -20px 30px -20px;
            padding: 30px 20px 20px 20px;
          }
          .header h1, .header .contact {
            color: white;
          }
        `;
      case 'minimal':
        return baseCSS + `
          .resume-preview {
            font-family: 'Helvetica Neue', Arial, sans-serif;
            font-weight: 300;
          }
          .section h2 {
            font-weight: 300;
            font-size: 20px;
          }
          .job-header h3 {
            font-weight: 400;
          }
        `;
      case 'executive':
        return baseCSS + `
          .resume-preview {
            font-family: 'Times New Roman', serif;
            background: #fafafa;
          }
          .header {
            background: #1a252f;
            color: white;
            margin: -20px -20px 30px -20px;
            padding: 30px 20px;
          }
          .header h1, .header .contact {
            color: white;
          }
          .section h2 {
            font-family: 'Georgia', serif;
            text-transform: uppercase;
            letter-spacing: 2px;
            font-size: 14px;
          }
        `;
      default:
        return baseCSS;
    }
  }
  
  getSampleData() {
    return {
      personalInfo: {
        name: 'John Doe',
        email: 'john.doe@email.com',
        phone: '(555) 123-4567',
        summary: 'Experienced software developer with 5+ years of expertise in full-stack development, specializing in React, Node.js, and cloud technologies. Proven track record of delivering scalable solutions and leading cross-functional teams.'
      },
      experience: [
        {
          position: 'Senior Software Developer',
          company: 'Tech Solutions Inc.',
          duration: '2021 - Present',
          details: 'Led development of microservices architecture serving 1M+ users. Implemented CI/CD pipelines reducing deployment time by 60%. Mentored junior developers and conducted code reviews.'
        },
        {
          position: 'Full Stack Developer',
          company: 'StartupXYZ',
          duration: '2019 - 2021',
          details: 'Developed responsive web applications using React and Node.js. Collaborated with design team to implement pixel-perfect UI components. Optimized database queries improving performance by 40%.'
        }
      ],
      education: [
        {
          degree: 'Bachelor of Science in Computer Science',
          institution: 'University of Technology',
          year: '2019'
        }
      ],
      skills: [
        'JavaScript', 'React', 'Node.js', 'Python', 'AWS', 'Docker', 'MongoDB', 'PostgreSQL', 'Git', 'Agile/Scrum'
      ]
    };
  }
  
  async createCustomTemplate(templateData) {
    const id = templateData.id || `custom-${Date.now()}`;
    
    this.templates[id] = {
      id,
      name: templateData.name,
      description: templateData.description,
      category: 'custom',
      preview: templateData.preview || '/templates/previews/custom.png',
      features: templateData.features || ['Custom design'],
      colors: templateData.colors || {
        primary: '#2c3e50',
        secondary: '#34495e',
        accent: '#3498db'
      },
      customCSS: templateData.customCSS || '',
      createdAt: new Date().toISOString()
    };
    
    return this.templates[id];
  }
  
  async deleteTemplate(id) {
    if (this.templates[id] && this.templates[id].category === 'custom') {
      delete this.templates[id];
      return true;
    }
    return false;
  }
  
  async getTemplateStats() {
    const templates = Object.values(this.templates);
    const categories = [...new Set(templates.map(t => t.category))];
    
    return {
      total: templates.length,
      categories: categories.map(cat => ({
        name: cat,
        count: templates.filter(t => t.category === cat).length
      })),
      mostPopular: 'modern', // This could be tracked with usage stats
      newest: templates.sort((a, b) => 
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      )[0]?.id
    };
  }
}

module.exports = new TemplateService();