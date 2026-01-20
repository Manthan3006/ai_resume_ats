const express = require('express');
const enhanceService = require('../services/enhanceService');

const router = express.Router();

// Enhance resume content using AI
router.post('/', async (req, res) => {
  try {
    const { resumeData, enhancementType, targetJob } = req.body;
    
    if (!resumeData) {
      return res.status(400).json({ error: 'Resume data is required' });
    }

    const enhancedData = await enhanceService.enhanceResumeContent(
      resumeData, 
      enhancementType, 
      targetJob
    );
    
    res.json({
      success: true,
      enhanced: enhancedData
    });
  } catch (error) {
    console.error('Enhancement error:', error);
    res.status(500).json({ error: 'Failed to enhance resume content' });
  }
});

// Enhance specific section
router.post('/section', async (req, res) => {
  try {
    const { section, content, context } = req.body;
    
    const enhancedSection = await enhanceService.enhanceSection(section, content, context);
    
    res.json({
      success: true,
      enhanced: enhancedSection
    });
  } catch (error) {
    console.error('Section enhancement error:', error);
    res.status(500).json({ error: 'Failed to enhance section' });
  }
});

module.exports = router;