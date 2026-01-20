const express = require('express');
const atsService = require('../services/atsService');

const router = express.Router();

// Get ATS score for resume
router.post('/score', async (req, res) => {
  try {
    const { resumeData, jobDescription } = req.body;
    
    if (!resumeData) {
      return res.status(400).json({ error: 'Resume data is required' });
    }

    const atsScore = await atsService.calculateATSScore(resumeData, jobDescription);
    
    res.json({
      success: true,
      score: atsScore
    });
  } catch (error) {
    console.error('ATS scoring error:', error);
    res.status(500).json({ error: 'Failed to calculate ATS score' });
  }
});

// Get ATS optimization suggestions
router.post('/suggestions', async (req, res) => {
  try {
    const { resumeData, atsScore } = req.body;
    
    const suggestions = await atsService.getOptimizationSuggestions(resumeData, atsScore);
    
    res.json({
      success: true,
      suggestions
    });
  } catch (error) {
    console.error('ATS suggestions error:', error);
    res.status(500).json({ error: 'Failed to get optimization suggestions' });
  }
});

// Test Apideck connection
router.get('/test-connection', async (req, res) => {
  try {
    const result = await atsService.testApideckConnection();
    
    res.json({
      success: result.success,
      message: result.message,
      data: result.data,
      error: result.error
    });
  } catch (error) {
    console.error('Connection test error:', error);
    res.status(500).json({ error: 'Failed to test connection' });
  }
});

module.exports = router;