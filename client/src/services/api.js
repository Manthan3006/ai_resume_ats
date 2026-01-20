import axios from 'axios'

// Use relative URLs in production, full URLs in development
const API_BASE_URL = import.meta.env.PROD ? '/api' : (import.meta.env.VITE_API_URL || '/api')

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`)
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error.response?.data || { error: error.message })
  }
)

export const resumeAPI = {
  // Upload resume file
  uploadFile: async (file) => {
    const formData = new FormData()
    formData.append('resume', file)
    
    return api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  // Parse uploaded file
  parseFile: async (filePath, mimetype) => {
    return api.post('/parse/file', { filePath, mimetype })
  },
  
  // Parse manual data
  parseManual: async (resumeData) => {
    return api.post('/parse/manual', resumeData)
  },
  
  // Get ATS score
  getATSScore: async (resumeData, jobDescription = '') => {
    return api.post('/ats/score', { resumeData, jobDescription })
  },
  
  // Get ATS suggestions
  getATSSuggestions: async (resumeData, atsScore) => {
    return api.post('/ats/suggestions', { resumeData, atsScore })
  },
  
  // Test ATS API connection
  testATSConnection: async () => {
    return api.get('/ats/test-connection')
  },
  
  // Enhance resume content
  enhanceResume: async (resumeData, enhancementType = 'general', targetJob = '') => {
    return api.post('/enhance', { resumeData, enhancementType, targetJob })
  },
  
  // Enhance specific section
  enhanceSection: async (section, content, context = '') => {
    return api.post('/enhance/section', { section, content, context })
  },
  
  // Get all templates
  getTemplates: async () => {
    return api.get('/templates')
  },
  
  // Get specific template
  getTemplate: async (id) => {
    return api.get(`/templates/${id}`)
  },
  
  // Generate template preview
  generatePreview: async (templateId, sampleData) => {
    return api.post(`/templates/${templateId}/preview`, { sampleData })
  },
  
  // Generate Word resume
  generateWord: async (resumeData, templateId) => {
    return api.post('/generate/word', { resumeData, templateId })
  },
  
  // Generate PDF resume
  generatePDF: async (resumeData, templateId) => {
    return api.post('/generate/pdf', { resumeData, templateId })
  },
  
  // Generate LaTeX source
  generateLatex: async (resumeData, templateId) => {
    return api.post('/generate/latex', { resumeData, templateId })
  },
  
  // Health check
  healthCheck: async () => {
    return api.get('/health')
  }
}

export default api