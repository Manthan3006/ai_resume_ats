const express = require('express');
const generateService = require('../services/generateService');

const router = express.Router();

// Generate resume in Word format
router.post('/word', async (req, res) => {
  try {
    const { resumeData, templateId } = req.body;
    
    if (!resumeData) {
      return res.status(400).json({ error: 'Resume data is required' });
    }

    const wordFile = await generateService.generateWordResume(resumeData, templateId);
    
    res.json({
      success: true,
      file: wordFile
    });
  } catch (error) {
    console.error('Word generation error:', error);
    res.status(500).json({ error: 'Failed to generate Word resume' });
  }
});

// Generate resume in PDF format
router.post('/pdf', async (req, res) => {
  try {
    const { resumeData, templateId } = req.body;
    
    if (!resumeData) {
      return res.status(400).json({ error: 'Resume data is required' });
    }

    const pdfFile = await generateService.generatePDFResume(resumeData, templateId);
    
    res.json({
      success: true,
      file: pdfFile
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF resume' });
  }
});

// Generate LaTeX source
router.post('/latex', async (req, res) => {
  try {
    const { resumeData, templateId } = req.body;
    
    const latexSource = await generateService.generateLatexSource(resumeData, templateId);
    
    res.json({
      success: true,
      latex: latexSource
    });
  } catch (error) {
    console.error('LaTeX generation error:', error);
    res.status(500).json({ error: 'Failed to generate LaTeX source' });
  }
});

module.exports = router;