const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const officegen = require('officegen');
const pdf = require('html-pdf');

class GenerateService {
  constructor() {
    this.outputDir = path.join(__dirname, '../../output');
    this.ensureOutputDir();
  }
  
  ensureOutputDir() {
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }
  
  async generateWordResume(resumeData, templateId = 'modern') {
    try {
      const docx = officegen('docx');
      const fileName = `resume-${uuidv4()}.docx`;
      const filePath = path.join(this.outputDir, fileName);
      
      // Add content to document
      this.addContentToWord(docx, resumeData, templateId);
      
      // Generate file
      await new Promise((resolve, reject) => {
        const out = fs.createWriteStream(filePath);
        out.on('error', reject);
        out.on('close', resolve);
        docx.generate(out);
      });
      
      return {
        fileName,
        filePath,
        downloadUrl: `/output/${fileName}`,
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Word generation error:', error);
      throw error;
    }
  }
  
  addContentToWord(docx, resumeData, templateId) {
    const sections = resumeData.sections;
    
    // Header with personal info
    if (sections.personalInfo) {
      const pObj = docx.createP({ align: 'center' });
      pObj.addText(sections.personalInfo.name || 'Your Name', { 
        font_size: 18, 
        bold: true 
      });
      
      const contactP = docx.createP({ align: 'center' });
      const contactInfo = [
        sections.personalInfo.email,
        sections.personalInfo.phone
      ].filter(Boolean).join(' | ');
      
      contactP.addText(contactInfo, { font_size: 11 });
      
      if (sections.personalInfo.summary) {
        docx.createP().addText(''); // Empty line
        const summaryP = docx.createP();
        summaryP.addText('PROFESSIONAL SUMMARY', { 
          font_size: 12, 
          bold: true 
        });
        docx.createP().addText(sections.personalInfo.summary);
      }
    }
    
    // Experience section
    if (sections.experience?.length) {
      docx.createP().addText(''); // Empty line
      const expHeader = docx.createP();
      expHeader.addText('PROFESSIONAL EXPERIENCE', { 
        font_size: 12, 
        bold: true 
      });
      
      sections.experience.forEach(exp => {
        docx.createP().addText(''); // Empty line
        const jobP = docx.createP();
        jobP.addText(`${exp.position || 'Position'} - ${exp.company || 'Company'}`, { 
          bold: true 
        });
        
        if (exp.duration) {
          const durationP = docx.createP();
          durationP.addText(exp.duration, { italic: true });
        }
        
        if (exp.details) {
          const detailsP = docx.createP();
          detailsP.addText(exp.details);
        }
      });
    }
    
    // Education section
    if (sections.education?.length) {
      docx.createP().addText(''); // Empty line
      const eduHeader = docx.createP();
      eduHeader.addText('EDUCATION', { 
        font_size: 12, 
        bold: true 
      });
      
      sections.education.forEach(edu => {
        docx.createP().addText(''); // Empty line
        const eduP = docx.createP();
        eduP.addText(`${edu.degree || 'Degree'} - ${edu.institution || 'Institution'}`, { 
          bold: true 
        });
        
        if (edu.year) {
          const yearP = docx.createP();
          yearP.addText(edu.year, { italic: true });
        }
      });
    }
    
    // Skills section
    if (sections.skills?.length) {
      docx.createP().addText(''); // Empty line
      const skillsHeader = docx.createP();
      skillsHeader.addText('TECHNICAL SKILLS', { 
        font_size: 12, 
        bold: true 
      });
      
      const skillsP = docx.createP();
      skillsP.addText(sections.skills.join(', '));
    }
    
    // Projects section
    if (sections.projects?.length) {
      docx.createP().addText(''); // Empty line
      const projectsHeader = docx.createP();
      projectsHeader.addText('PROJECTS', { 
        font_size: 12, 
        bold: true 
      });
      
      sections.projects.forEach(project => {
        docx.createP().addText(''); // Empty line
        const projectP = docx.createP();
        projectP.addText(project.name || 'Project Name', { bold: true });
        
        if (project.description) {
          const descP = docx.createP();
          descP.addText(project.description);
        }
        
        if (project.technologies?.length) {
          const techP = docx.createP();
          techP.addText(`Technologies: ${project.technologies.join(', ')}`, { 
            italic: true 
          });
        }
      });
    }
  }
  
  async generatePDFResume(resumeData, templateId = 'modern') {
    try {
      const html = this.generateHTMLResume(resumeData, templateId);
      const fileName = `resume-${uuidv4()}.pdf`;
      const filePath = path.join(this.outputDir, fileName);
      
      const options = {
        format: 'A4',
        border: {
          top: '0.5in',
          right: '0.5in',
          bottom: '0.5in',
          left: '0.5in'
        }
      };
      
      await new Promise((resolve, reject) => {
        pdf.create(html, options).toFile(filePath, (err, res) => {
          if (err) reject(err);
          else resolve(res);
        });
      });
      
      return {
        fileName,
        filePath,
        downloadUrl: `/output/${fileName}`,
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('PDF generation error:', error);
      throw error;
    }
  }
  
  generateHTMLResume(resumeData, templateId) {
    const sections = resumeData.sections;
    const styles = this.getTemplateStyles(templateId);
    
    let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>${styles}</style>
    </head>
    <body>
      <div class="resume">
    `;
    
    // Header
    if (sections.personalInfo) {
      html += `
        <div class="header">
          <h1>${sections.personalInfo.name || 'Your Name'}</h1>
          <div class="contact">
            ${sections.personalInfo.email || ''} | ${sections.personalInfo.phone || ''}
          </div>
          ${sections.personalInfo.summary ? `
            <div class="summary">
              <h2>Professional Summary</h2>
              <p>${sections.personalInfo.summary}</p>
            </div>
          ` : ''}
        </div>
      `;
    }
    
    // Experience
    if (sections.experience?.length) {
      html += `
        <div class="section">
          <h2>Professional Experience</h2>
      `;
      
      sections.experience.forEach(exp => {
        html += `
          <div class="experience-item">
            <div class="job-header">
              <h3>${exp.position || 'Position'}</h3>
              <span class="company">${exp.company || 'Company'}</span>
              ${exp.duration ? `<span class="duration">${exp.duration}</span>` : ''}
            </div>
            ${exp.details ? `<p class="details">${exp.details}</p>` : ''}
          </div>
        `;
      });
      
      html += '</div>';
    }
    
    // Education
    if (sections.education?.length) {
      html += `
        <div class="section">
          <h2>Education</h2>
      `;
      
      sections.education.forEach(edu => {
        html += `
          <div class="education-item">
            <h3>${edu.degree || 'Degree'}</h3>
            <span class="institution">${edu.institution || 'Institution'}</span>
            ${edu.year ? `<span class="year">${edu.year}</span>` : ''}
          </div>
        `;
      });
      
      html += '</div>';
    }
    
    // Skills
    if (sections.skills?.length) {
      html += `
        <div class="section">
          <h2>Technical Skills</h2>
          <p class="skills">${sections.skills.join(', ')}</p>
        </div>
      `;
    }
    
    // Projects
    if (sections.projects?.length) {
      html += `
        <div class="section">
          <h2>Projects</h2>
      `;
      
      sections.projects.forEach(project => {
        html += `
          <div class="project-item">
            <h3>${project.name || 'Project Name'}</h3>
            ${project.description ? `<p>${project.description}</p>` : ''}
            ${project.technologies?.length ? `
              <p class="technologies">Technologies: ${project.technologies.join(', ')}</p>
            ` : ''}
          </div>
        `;
      });
      
      html += '</div>';
    }
    
    html += `
        </div>
      </body>
    </html>
    `;
    
    return html;
  }
  
  getTemplateStyles(templateId) {
    const baseStyles = `
      body {
        font-family: 'Arial', sans-serif;
        line-height: 1.6;
        color: #333;
        max-width: 800px;
        margin: 0 auto;
        padding: 20px;
      }
      
      .resume {
        background: white;
      }
      
      .header {
        text-align: center;
        border-bottom: 2px solid #333;
        padding-bottom: 20px;
        margin-bottom: 30px;
      }
      
      .header h1 {
        font-size: 28px;
        margin: 0 0 10px 0;
        color: #2c3e50;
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
        color: #2c3e50;
        border-bottom: 1px solid #eee;
        padding-bottom: 5px;
      }
      
      .section {
        margin-bottom: 30px;
      }
      
      .section h2 {
        font-size: 18px;
        color: #2c3e50;
        border-bottom: 2px solid #3498db;
        padding-bottom: 5px;
        margin-bottom: 15px;
      }
      
      .experience-item, .education-item, .project-item {
        margin-bottom: 20px;
      }
      
      .job-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 5px;
      }
      
      .job-header h3 {
        margin: 0;
        color: #2c3e50;
        font-size: 16px;
      }
      
      .company, .institution {
        font-weight: bold;
        color: #3498db;
      }
      
      .duration, .year {
        font-style: italic;
        color: #666;
        font-size: 14px;
      }
      
      .details {
        margin: 10px 0;
        text-align: justify;
      }
      
      .skills {
        background: #f8f9fa;
        padding: 15px;
        border-radius: 5px;
        border-left: 4px solid #3498db;
      }
      
      .technologies {
        font-style: italic;
        color: #666;
        font-size: 14px;
      }
    `;
    
    // Add template-specific styles
    switch (templateId) {
      case 'modern':
        return baseStyles + `
          .header h1 { color: #e74c3c; }
          .section h2 { border-bottom-color: #e74c3c; }
          .company, .institution { color: #e74c3c; }
          .skills { border-left-color: #e74c3c; }
        `;
      case 'professional':
        return baseStyles + `
          .header h1 { color: #34495e; }
          .section h2 { border-bottom-color: #34495e; }
          .company, .institution { color: #34495e; }
          .skills { border-left-color: #34495e; }
        `;
      default:
        return baseStyles;
    }
  }
  
  async generateLatexSource(resumeData, templateId = 'modern') {
    try {
      const template = await this.getLatexTemplate(templateId);
      const filledTemplate = this.fillLatexTemplate(template, resumeData);
      
      const fileName = `resume-${uuidv4()}.tex`;
      const filePath = path.join(this.outputDir, fileName);
      
      fs.writeFileSync(filePath, filledTemplate);
      
      return {
        fileName,
        filePath,
        source: filledTemplate,
        downloadUrl: `/output/${fileName}`,
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('LaTeX generation error:', error);
      throw error;
    }
  }
  
  async getLatexTemplate(templateId) {
    // Return a basic LaTeX template
    return `
\\documentclass[letterpaper,11pt]{article}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}

\\titleformat{\\section}{
  \\vspace{-4pt}\\scshape\\raggedright\\large
}{}{0em}{}[\\color{black}\\titlerule \\vspace{-5pt}]

\\begin{document}

%----------HEADING----------
\\begin{center}
    \\textbf{\\Huge \\scshape {{NAME}}} \\\\ \\vspace{1pt}
    {{EMAIL}} $|$ {{PHONE}}
\\end{center}

{{SUMMARY_SECTION}}

%-----------EXPERIENCE-----------
\\section{Experience}
{{EXPERIENCE_SECTION}}

%-----------EDUCATION-----------
\\section{Education}
{{EDUCATION_SECTION}}

%-----------TECHNICAL SKILLS-----------
\\section{Technical Skills}
{{SKILLS_SECTION}}

%-----------PROJECTS-----------
\\section{Projects}
{{PROJECTS_SECTION}}

\\end{document}
    `;
  }
  
  fillLatexTemplate(template, resumeData) {
    const sections = resumeData.sections;
    let filled = template;
    
    // Fill personal info
    filled = filled.replace('{{NAME}}', sections.personalInfo?.name || 'Your Name');
    filled = filled.replace('{{EMAIL}}', sections.personalInfo?.email || 'your.email@example.com');
    filled = filled.replace('{{PHONE}}', sections.personalInfo?.phone || '(555) 123-4567');
    
    // Fill summary
    const summarySection = sections.personalInfo?.summary ? 
      `\\section{Professional Summary}\n${sections.personalInfo.summary}` : '';
    filled = filled.replace('{{SUMMARY_SECTION}}', summarySection);
    
    // Fill experience
    let experienceSection = '';
    if (sections.experience?.length) {
      sections.experience.forEach(exp => {
        experienceSection += `
  \\resumeSubheading
    {${exp.position || 'Position'}}{${exp.duration || ''}}
    {${exp.company || 'Company'}}{}
    \\resumeItemListStart
      \\resumeItem{${exp.details || 'Job responsibilities and achievements'}}
    \\resumeItemListEnd
        `;
      });
    }
    filled = filled.replace('{{EXPERIENCE_SECTION}}', experienceSection);
    
    // Fill education
    let educationSection = '';
    if (sections.education?.length) {
      sections.education.forEach(edu => {
        educationSection += `
  \\resumeSubheading
    {${edu.institution || 'Institution'}}{${edu.year || ''}}
    {${edu.degree || 'Degree'}}{}
        `;
      });
    }
    filled = filled.replace('{{EDUCATION_SECTION}}', educationSection);
    
    // Fill skills
    const skillsSection = sections.skills?.length ? 
      `\\textbf{Languages/Technologies:} ${sections.skills.join(', ')}` : '';
    filled = filled.replace('{{SKILLS_SECTION}}', skillsSection);
    
    // Fill projects
    let projectsSection = '';
    if (sections.projects?.length) {
      sections.projects.forEach(project => {
        projectsSection += `
  \\resumeProjectHeading
    {\\textbf{${project.name || 'Project Name'}}}{}
    \\resumeItemListStart
      \\resumeItem{${project.description || 'Project description'}}
      ${project.technologies?.length ? `\\resumeItem{Technologies: ${project.technologies.join(', ')}}` : ''}
    \\resumeItemListEnd
        `;
      });
    }
    filled = filled.replace('{{PROJECTS_SECTION}}', projectsSection);
    
    return filled;
  }
}

module.exports = new GenerateService();