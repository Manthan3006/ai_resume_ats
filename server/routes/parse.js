const express = require('express');
const parseService = require('../services/parseService');

const router = express.Router();

// Parse uploaded resume file
router.post('/file', async (req, res) => {
  try {
    const { filePath, mimetype } = req.body;
    
    if (!filePath) {
      return res.status(400).json({ error: 'File path is required' });
    }

    const parsedData = await parseService.parseResumeFile(filePath, mimetype);
    
    res.json({
      success: true,
      data: parsedData
    });
  } catch (error) {
    console.error('Parse error:', error);
    res.status(500).json({ error: 'Failed to parse resume file' });
  }
});

// Parse manual resume data
router.post('/manual', async (req, res) => {
  try {
    const resumeData = req.body;
    
    const structuredData = parseService.structureManualData(resumeData);
    
    res.json({
      success: true,
      data: structuredData
    });
  } catch (error) {
    console.error('Manual parse error:', error);
    res.status(500).json({ error: 'Failed to process manual resume data' });
  }
});

module.exports = router;