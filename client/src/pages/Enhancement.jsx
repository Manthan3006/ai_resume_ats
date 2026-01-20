import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkles, BarChart3, ArrowRight, RefreshCw } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useResume } from '../context/ResumeContext'
import { resumeAPI } from '../services/api'

export default function Enhancement() {
  const navigate = useNavigate()
  const { 
    resumeData, 
    atsScore, 
    enhancedData,
    loading,
    setLoading, 
    setATSScore, 
    setEnhancedData 
  } = useResume()
  
  const [targetJob, setTargetJob] = useState('')
  const [enhancementType, setEnhancementType] = useState('general')
  const [showComparison, setShowComparison] = useState(false)
  
  useEffect(() => {
    if (resumeData.sections && !atsScore) {
      calculateATSScore()
    }
  }, [resumeData])
  
  const calculateATSScore = async (jobDescription = '') => {
    setLoading(true)
    try {
      const result = await resumeAPI.getATSScore(resumeData, jobDescription)
      setATSScore(result.score)
    } catch (error) {
      console.error('ATS scoring error:', error)
      toast.error('Failed to calculate ATS score')
    } finally {
      setLoading(false)
    }
  }
  
  const enhanceResume = async () => {
    setLoading(true)
    try {
      const result = await resumeAPI.enhanceResume(resumeData, enhancementType, targetJob)
      setEnhancedData(result.enhanced)
      setShowComparison(true)
      toast.success('Resume enhanced successfully!')
      
      // Recalculate ATS score for enhanced version
      if (targetJob) {
        const newScore = await resumeAPI.getATSScore(result.enhanced, targetJob)
        setATSScore(newScore.score)
      }
    } catch (error) {
      console.error('Enhancement error:', error)
      toast.error('Failed to enhance resume')
    } finally {
      setLoading(false)
    }
  }
  
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }
  
  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-green-100'
    if (score >= 60) return 'bg-yellow-100'
    return 'bg-red-100'
  }
  
  if (!resumeData.sections) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">No resume data found.</p>
        <button
          onClick={() => navigate('/upload')}
          className="btn-primary"
        >
          Upload Resume
        </button>
      </div>
    )
  }
  
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">AI Enhancement & ATS Optimization</h1>
        <p className="mt-2 text-gray-600">
          Improve your resume with AI-powered suggestions and ATS optimization
        </p>
      </div>
      
      {/* ATS Score Card */}
      {atsScore && (
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                ATS Score Analysis
              </h2>
              <button
                onClick={() => calculateATSScore(targetJob)}
                className="btn-outline flex items-center"
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Recalculate
              </button>
            </div>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${getScoreBgColor(atsScore.overall)}`}>
                  <span className={`text-3xl font-bold ${getScoreColor(atsScore.overall)}`}>
                    {atsScore.overall}
                  </span>
                </div>
                <p className="mt-2 text-lg font-medium">Overall ATS Score</p>
                <p className="text-sm text-gray-600">
                  {atsScore.overall >= 80 ? 'Excellent' : 
                   atsScore.overall >= 60 ? 'Good' : 'Needs Improvement'}
                </p>
              </div>
              
              <div className="space-y-3">
                <h3 className="font-medium">Score Breakdown:</h3>
                {Object.entries(atsScore.breakdown || {}).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center">
                    <span className="capitalize text-sm">{key.replace(/([A-Z])/g, ' $1')}</span>
                    <div className="flex items-center">
                      <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className={`h-2 rounded-full ${value >= 80 ? 'bg-green-500' : value >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${value}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium w-8">{value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {atsScore.suggestions?.length > 0 && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Suggestions for Improvement:</h4>
                <ul className="space-y-1 text-sm text-blue-800">
                  {atsScore.suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start">
                      <span className="mr-2">•</span>
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Enhancement Options */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold flex items-center">
            <Sparkles className="h-5 w-5 mr-2" />
            AI Enhancement Options
          </h2>
        </div>
        <div className="card-content space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">Enhancement Type</label>
              <select
                className="input"
                value={enhancementType}
                onChange={(e) => setEnhancementType(e.target.value)}
              >
                <option value="general">General Improvement</option>
                <option value="keywords">Keyword Optimization</option>
                <option value="impact">Impact & Achievements</option>
                <option value="ats">ATS Optimization</option>
                <option value="industry">Industry-Specific</option>
              </select>
            </div>
            
            <div>
              <label className="label">Target Job Description (Optional)</label>
              <textarea
                className="textarea"
                rows={3}
                value={targetJob}
                onChange={(e) => setTargetJob(e.target.value)}
                placeholder="Paste the job description to optimize for specific keywords and requirements..."
              />
            </div>
          </div>
          
          <div className="flex justify-center">
            <button
              onClick={enhanceResume}
              disabled={loading}
              className="btn-primary flex items-center text-lg px-8 py-3"
            >
              <Sparkles className={`h-5 w-5 mr-2 ${loading ? 'animate-pulse' : ''}`} />
              {loading ? 'Enhancing...' : 'Enhance Resume'}
            </button>
          </div>
        </div>
      </div>
      
      {/* Comparison View */}
      {showComparison && enhancedData && (
        <div className="card">
          <div className="card-header">
            <h2 className="text-xl font-semibold">Before vs After Comparison</h2>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Original</h3>
                <div className="bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
                  <div className="space-y-4 text-sm">
                    <div>
                      <h4 className="font-medium">Personal Info:</h4>
                      <p>{resumeData.sections.personalInfo?.name}</p>
                      <p>{resumeData.sections.personalInfo?.summary}</p>
                    </div>
                    
                    {resumeData.sections.experience?.length > 0 && (
                      <div>
                        <h4 className="font-medium">Experience:</h4>
                        {resumeData.sections.experience.slice(0, 2).map((exp, index) => (
                          <div key={index} className="mb-2">
                            <p className="font-medium">{exp.position} - {exp.company}</p>
                            <p className="text-gray-600 text-xs">{exp.details?.substring(0, 100)}...</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-medium text-green-700 mb-3">Enhanced</h3>
                <div className="bg-green-50 p-4 rounded-lg max-h-96 overflow-y-auto">
                  <div className="space-y-4 text-sm">
                    <div>
                      <h4 className="font-medium">Personal Info:</h4>
                      <p>{enhancedData.sections.personalInfo?.name}</p>
                      <p>{enhancedData.sections.personalInfo?.summary}</p>
                    </div>
                    
                    {enhancedData.sections.experience?.length > 0 && (
                      <div>
                        <h4 className="font-medium">Experience:</h4>
                        {enhancedData.sections.experience.slice(0, 2).map((exp, index) => (
                          <div key={index} className="mb-2">
                            <p className="font-medium">{exp.position} - {exp.company}</p>
                            <p className="text-gray-600 text-xs">{exp.details?.substring(0, 100)}...</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex justify-center space-x-4">
              <button
                onClick={() => setShowComparison(false)}
                className="btn-outline"
              >
                Use Original
              </button>
              <button
                onClick={() => {
                  // Update resume data with enhanced version
                  // setResumeData(enhancedData)
                  navigate('/templates')
                }}
                className="btn-primary flex items-center"
              >
                Use Enhanced Version
                <ArrowRight className="h-4 w-4 ml-2" />
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Continue Button */}
      {!showComparison && (
        <div className="text-center">
          <button
            onClick={() => navigate('/templates')}
            className="btn-primary flex items-center mx-auto"
          >
            Continue to Templates
            <ArrowRight className="h-4 w-4 ml-2" />
          </button>
        </div>
      )}
    </div>
  )
}