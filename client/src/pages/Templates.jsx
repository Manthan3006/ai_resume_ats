import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, Check, ArrowRight } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useResume } from '../context/ResumeContext'
import { resumeAPI } from '../services/api'

export default function Templates() {
  const navigate = useNavigate()
  const { selectedTemplate, setSelectedTemplate, setLoading } = useResume()
  const [templates, setTemplates] = useState([])
  const [previewData, setPreviewData] = useState({})
  const [showPreview, setShowPreview] = useState(null)
  
  useEffect(() => {
    loadTemplates()
  }, [])
  
  const loadTemplates = async () => {
    setLoading(true)
    try {
      const result = await resumeAPI.getTemplates()
      setTemplates(result.templates)
    } catch (error) {
      console.error('Templates loading error:', error)
      toast.error('Failed to load templates')
    } finally {
      setLoading(false)
    }
  }
  
  const handlePreview = async (templateId) => {
    if (previewData[templateId]) {
      setShowPreview(templateId)
      return
    }
    
    try {
      const result = await resumeAPI.generatePreview(templateId)
      setPreviewData(prev => ({ ...prev, [templateId]: result }))
      setShowPreview(templateId)
    } catch (error) {
      console.error('Preview error:', error)
      toast.error('Failed to generate preview')
    }
  }
  
  const handleSelectTemplate = (templateId) => {
    setSelectedTemplate(templateId)
    toast.success('Template selected!')
  }
  
  const getCategoryColor = (category) => {
    const colors = {
      professional: 'bg-blue-100 text-blue-800',
      creative: 'bg-purple-100 text-purple-800',
      minimal: 'bg-gray-100 text-gray-800',
      traditional: 'bg-green-100 text-green-800',
      executive: 'bg-indigo-100 text-indigo-800',
      custom: 'bg-orange-100 text-orange-800'
    }
    return colors[category] || 'bg-gray-100 text-gray-800'
  }
  
  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Choose Your Template</h1>
        <p className="mt-2 text-gray-600">
          Select a professional template that matches your industry and style
        </p>
      </div>
      
      {/* Template Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <div
            key={template.id}
            className={`card cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedTemplate === template.id 
                ? 'ring-2 ring-blue-500 shadow-lg' 
                : 'hover:shadow-md'
            }`}
          >
            <div className="card-content p-0">
              {/* Template Preview Image */}
              <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 rounded-t-lg overflow-hidden">
                <div 
                  className="absolute inset-0 flex items-center justify-center text-gray-400"
                  style={{
                    background: `linear-gradient(135deg, ${template.colors?.primary || '#3498db'}, ${template.colors?.secondary || '#2c3e50'})`
                  }}
                >
                  <div className="text-white text-center">
                    <div className="text-lg font-bold">{template.name}</div>
                    <div className="text-sm opacity-75">Preview</div>
                  </div>
                </div>
                
                {/* Selected Indicator */}
                {selectedTemplate === template.id && (
                  <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full p-1">
                    <Check className="h-4 w-4" />
                  </div>
                )}
              </div>
              
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {template.name}
                  </h3>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(template.category)}`}>
                    {template.category}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-3">
                  {template.description}
                </p>
                
                {/* Features */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {template.features?.map((feature, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
                
                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => handlePreview(template.id)}
                    className="btn-outline flex-1 flex items-center justify-center"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Preview
                  </button>
                  <button
                    onClick={() => handleSelectTemplate(template.id)}
                    className={`flex-1 ${
                      selectedTemplate === template.id 
                        ? 'btn-primary' 
                        : 'btn-secondary'
                    }`}
                  >
                    {selectedTemplate === template.id ? 'Selected' : 'Select'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Preview Modal */}
      {showPreview && previewData[showPreview] && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-auto">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                Template Preview: {templates.find(t => t.id === showPreview)?.name}
              </h3>
              <button
                onClick={() => setShowPreview(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6">
              <div 
                className="border rounded-lg overflow-hidden"
                dangerouslySetInnerHTML={{ __html: previewData[showPreview].html }}
              />
              
              <div className="mt-6 flex justify-center space-x-4">
                <button
                  onClick={() => setShowPreview(null)}
                  className="btn-outline"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handleSelectTemplate(showPreview)
                    setShowPreview(null)
                  }}
                  className="btn-primary"
                >
                  Select This Template
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Continue Button */}
      {selectedTemplate && (
        <div className="text-center">
          <button
            onClick={() => navigate('/generate')}
            className="btn-primary flex items-center mx-auto text-lg px-8 py-3"
          >
            Continue to Generate
            <ArrowRight className="h-4 w-4 ml-2" />
          </button>
        </div>
      )}
      
      {/* Template Categories Info */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold">Template Categories</h2>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-blue-700">Professional</h4>
              <p className="text-gray-600">Clean, corporate-friendly designs suitable for most industries</p>
            </div>
            <div>
              <h4 className="font-medium text-purple-700">Creative</h4>
              <p className="text-gray-600">Eye-catching designs for creative professionals and designers</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-700">Minimal</h4>
              <p className="text-gray-600">Simple, clean layouts that focus on content over design</p>
            </div>
            <div>
              <h4 className="font-medium text-green-700">Traditional</h4>
              <p className="text-gray-600">Classic resume formats preferred by conservative industries</p>
            </div>
            <div>
              <h4 className="font-medium text-indigo-700">Executive</h4>
              <p className="text-gray-600">Premium designs for senior-level and executive positions</p>
            </div>
            <div>
              <h4 className="font-medium text-orange-700">Custom</h4>
              <p className="text-gray-600">User-created templates with unique styling and layouts</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}