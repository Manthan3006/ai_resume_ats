const express = require('express');
const templateService = require('../services/templateService');

const router = express.Router();

// Get all available templates
router.get('/', async (req, res) => {
  try {
    const templates = await templateService.getAllTemplates();
    
    res.json({
      success: true,
      templates
    });
  } catch (error) {
    console.error('Templates error:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
});

// Get specific template
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const template = await templateService.getTemplate(id);
    
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    
    res.json({
      success: true,
      template
    });
  } catch (error) {
    console.error('Template fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch template' });
  }
});

// Preview template
router.post('/:id/preview', async (req, res) => {
  try {
    const { id } = req.params;
    const { sampleData } = req.body;
    
    const preview = await templateService.generatePreview(id, sampleData);
    
    res.json({
      success: true,
      preview
    });
  } catch (error) {
    console.error('Template preview error:', error);
    res.status(500).json({ error: 'Failed to generate template preview' });
  }
});

module.exports = router;