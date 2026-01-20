import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, FileText, File, Code, CheckCircle, AlertCircle } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useResume } from '../context/ResumeContext'
import { resumeAPI } from '../services/api'

export default function Generate() {
  const navigate = useNavigate()
  const { 
    resumeData, 
    enhancedData, 
    selectedTemplate, 
    generatedFiles,
    loading,
    setLoading, 
    addGeneratedFile 
  } = useResume()
  
  const [generatingFormats, setGeneratingFormats] = useState({})
  
  const currentData = enhancedData || resumeData
  
  const generateFormat = async (format) => {
    if (!currentData.sections) {
      toast.error('No resume data available')
      return
    }
    
    setGeneratingFormats(prev => ({ ...prev, [format]: true }))
    
    try {
      let result
      switch (format) {
        case 'word':
          result = await resumeAPI.generateWord(currentData, selectedTemplate)
          break
        case 'pdf':
          result = await resumeAPI.generatePDF(currentData, selectedTemplate)
          break
        case 'latex':
          result = await resumeAPI.generateLatex(currentData, selectedTemplate)
          break
        default:
          throw new Error('Unsupported format')
      }
      
      addGeneratedFile({ ...result.file, format })
      toast.success(`${format.toUpperCase()} resume generated successfully!`)
      
    } catch (error) {
      console.error(`${format} generation error:`, error)
      toast.error(`Failed to generate ${format.toUpperCase()} resume`)
    } finally {
      setGeneratingFormats(prev => ({ ...prev, [format]: false }))
    }
  }
  
  const downloadFile = (file) => {
    const link = document.createElement('a')
    link.href = file.downloadUrl
    link.download = file.fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
  
  const formatOptions = [
    {
      id: 'word',
      name: 'Microsoft Word',
      description: 'Editable .docx format for easy customization',
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      recommended: true
    },
    {
      id: 'pdf',
      name: 'PDF Document',
      description: 'Professional PDF format for job applications',
      icon: File,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      recommended: true
    },
    {
      id: 'latex',
      name: 'LaTeX Source',
      description: 'LaTeX source code for advanced customization',
      icon: Code,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      recommended: false
    }
  ]
  
  if (!currentData.sections) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 mb-4">No resume data found.</p>
        <button
          onClick={() => navigate('/upload')}
          className="btn-primary"
        >
          Start Over
        </button>
      </div>
    )
  }
  
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Generate Your Resume</h1>
        <p className="mt-2 text-gray-600">
          Download your optimized resume in multiple formats
        </p>
      </div>
      
      {/* Resume Summary */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold">Resume Summary</h2>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {currentData.sections.personalInfo?.name || 'Your Name'}
              </div>
              <p className="text-sm text-gray-600">Candidate Name</p>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {selectedTemplate || 'modern'}
              </div>
              <p className="text-sm text-gray-600">Selected Template</p>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {enhancedData ? 'Enhanced' : 'Original'}
              </div>
              <p className="text-sm text-gray-600">Content Version</p>
            </div>
          </div>
          
          {currentData.sections.personalInfo?.summary && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-2">Professional Summary:</h4>
              <p className="text-sm text-gray-700">
                {currentData.sections.personalInfo.summary}
              </p>
            </div>
          )}
        </div>
      </div>
      
      {/* Format Selection */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold">Choose Format</h2>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {formatOptions.map((format) => {
              const Icon = format.icon
              const isGenerating = generatingFormats[format.id]
              const isGenerated = generatedFiles.some(f => f.format === format.id)
              
              return (
                <div
                  key={format.id}
                  className={`relative border-2 rounded-lg p-6 text-center transition-all ${
                    isGenerated 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {format.recommended && (
                    <div className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                      Recommended
                    </div>
                  )}
                  
                  {isGenerated && (
                    <div className="absolute -top-2 -left-2 bg-green-500 text-white rounded-full p-1">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                  )}
                  
                  <div className={`inline-flex p-4 rounded-full ${format.bgColor} mb-4`}>
                    <Icon className={`h-8 w-8 ${format.color}`} />
                  </div>
                  
                  <h3 className="text-lg font-semibold mb-2">{format.name}</h3>
                  <p className="text-sm text-gray-600 mb-4">{format.description}</p>
                  
                  <button
                    onClick={() => generateFormat(format.id)}
                    disabled={isGenerating}
                    className={`w-full ${
                      isGenerated 
                        ? 'btn-secondary' 
                        : 'btn-primary'
                    } ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isGenerating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Generating...
                      </>
                    ) : isGenerated ? (
                      'Regenerate'
                    ) : (
                      'Generate'
                    )}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>
      
      {/* Generated Files */}
      {generatedFiles.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="text-xl font-semibold">Generated Files</h2>
          </div>
          <div className="card-content">
            <div className="space-y-4">
              {generatedFiles.map((file, index) => {
                const format = formatOptions.find(f => f.id === file.format)
                const Icon = format?.icon || FileText
                
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border rounded-lg bg-gray-50"
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className={`h-6 w-6 ${format?.color || 'text-gray-600'}`} />
                      <div>
                        <p className="font-medium">{file.fileName}</p>
                        <p className="text-sm text-gray-600">
                          Generated on {new Date(file.generatedAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => downloadFile(file)}
                      className="btn-primary flex items-center"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
      
      {/* Action Buttons */}
      <div className="flex justify-center space-x-4">
        <button
          onClick={() => navigate('/templates')}
          className="btn-outline"
        >
          Change Template
        </button>
        
        <button
          onClick={() => navigate('/dashboard')}
          className="btn-primary"
        >
          View Dashboard
        </button>
        
        {generatedFiles.length > 0 && (
          <button
            onClick={() => {
              generatedFiles.forEach(file => downloadFile(file))
              toast.success('All files downloaded!')
            }}
            className="btn-secondary flex items-center"
          >
            <Download className="h-4 w-4 mr-2" />
            Download All
          </button>
        )}
      </div>
      
      {/* Tips */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold">Next Steps</h3>
        </div>
        <div className="card-content">
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
              Download the Word version for easy editing and customization
            </li>
            <li className="flex items-start">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
              Use the PDF version for job applications and online submissions
            </li>
            <li className="flex items-start">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
              Tailor your resume for each job application using the generated base
            </li>
            <li className="flex items-start">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
              Keep your resume updated and regenerate when needed
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}