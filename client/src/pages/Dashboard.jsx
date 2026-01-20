import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  BarChart3, 
  FileText, 
  Download, 
  Sparkles, 
  TrendingUp, 
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react'
import { useResume } from '../context/ResumeContext'
import { resumeAPI } from '../services/api'

export default function Dashboard() {
  const navigate = useNavigate()
  const { 
    resumeData, 
    atsScore, 
    enhancedData, 
    selectedTemplate, 
    generatedFiles,
    setLoading 
  } = useResume()
  
  const [stats, setStats] = useState({
    totalResumes: 1,
    avgATSScore: atsScore?.overall || 0,
    enhancementsUsed: enhancedData ? 1 : 0,
    templatesUsed: selectedTemplate ? 1 : 0
  })
  
  const [recentActivity, setRecentActivity] = useState([])
  
  useEffect(() => {
    generateRecentActivity()
  }, [resumeData, atsScore, enhancedData, generatedFiles])
  
  const generateRecentActivity = () => {
    const activities = []
    
    if (resumeData.sections) {
      activities.push({
        id: 1,
        type: 'upload',
        title: 'Resume data processed',
        description: 'Resume information extracted and structured',
        timestamp: new Date().toISOString(),
        status: 'completed'
      })
    }
    
    if (atsScore) {
      activities.push({
        id: 2,
        type: 'analysis',
        title: 'ATS score calculated',
        description: `Overall score: ${atsScore.overall}/100`,
        timestamp: new Date().toISOString(),
        status: atsScore.overall >= 70 ? 'completed' : 'warning'
      })
    }
    
    if (enhancedData) {
      activities.push({
        id: 3,
        type: 'enhancement',
        title: 'AI enhancement completed',
        description: 'Resume content improved with AI suggestions',
        timestamp: new Date().toISOString(),
        status: 'completed'
      })
    }
    
    if (selectedTemplate) {
      activities.push({
        id: 4,
        type: 'template',
        title: 'Template selected',
        description: `Using ${selectedTemplate} template`,
        timestamp: new Date().toISOString(),
        status: 'completed'
      })
    }
    
    generatedFiles.forEach((file, index) => {
      activities.push({
        id: 5 + index,
        type: 'generation',
        title: `${file.format?.toUpperCase()} resume generated`,
        description: file.fileName,
        timestamp: file.generatedAt,
        status: 'completed'
      })
    })
    
    setRecentActivity(activities.reverse())
  }
  
  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }
  
  const getTypeIcon = (type) => {
    switch (type) {
      case 'upload':
        return <FileText className="h-5 w-5 text-blue-500" />
      case 'analysis':
        return <BarChart3 className="h-5 w-5 text-purple-500" />
      case 'enhancement':
        return <Sparkles className="h-5 w-5 text-yellow-500" />
      case 'template':
        return <FileText className="h-5 w-5 text-green-500" />
      case 'generation':
        return <Download className="h-5 w-5 text-indigo-500" />
      default:
        return <Clock className="h-5 w-5 text-gray-500" />
    }
  }
  
  const quickActions = [
    {
      title: 'Upload New Resume',
      description: 'Start with a new resume file',
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      action: () => navigate('/upload')
    },
    {
      title: 'Enhance Current',
      description: 'Improve your existing resume',
      icon: Sparkles,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      action: () => navigate('/enhance'),
      disabled: !resumeData.sections
    },
    {
      title: 'Try New Template',
      description: 'Change your resume design',
      icon: RefreshCw,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      action: () => navigate('/templates'),
      disabled: !resumeData.sections
    },
    {
      title: 'Generate Resume',
      description: 'Download in multiple formats',
      icon: Download,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      action: () => navigate('/generate'),
      disabled: !resumeData.sections
    }
  ]
  
  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Track your resume building progress and manage your documents
        </p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="card-content p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-50 rounded-lg">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Resumes</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalResumes}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-content p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-50 rounded-lg">
                <BarChart3 className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">ATS Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.avgATSScore || 'N/A'}
                  {stats.avgATSScore && <span className="text-sm text-gray-500">/100</span>}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-content p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-50 rounded-lg">
                <Sparkles className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Enhancements</p>
                <p className="text-2xl font-bold text-gray-900">{stats.enhancementsUsed}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <div className="card-content p-6">
            <div className="flex items-center">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <Download className="h-6 w-6 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Downloads</p>
                <p className="text-2xl font-bold text-gray-900">{generatedFiles.length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Current Resume Status */}
      {resumeData.sections && (
        <div className="card">
          <div className="card-header">
            <h2 className="text-xl font-semibold">Current Resume Status</h2>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">
                  {resumeData.sections.personalInfo?.name || 'Unnamed Resume'}
                </div>
                <p className="text-sm text-gray-600">Resume Name</p>
              </div>
              
              <div className="text-center">
                <div className={`text-lg font-semibold ${
                  atsScore?.overall >= 80 ? 'text-green-600' :
                  atsScore?.overall >= 60 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {atsScore?.overall || 'Not Scored'}
                  {atsScore?.overall && '/100'}
                </div>
                <p className="text-sm text-gray-600">ATS Score</p>
              </div>
              
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900">
                  {selectedTemplate || 'No Template'}
                </div>
                <p className="text-sm text-gray-600">Template</p>
              </div>
            </div>
            
            {atsScore?.overall && atsScore.overall < 70 && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-yellow-600 mr-2" />
                  <p className="text-sm text-yellow-800">
                    Your ATS score could be improved. Consider using AI enhancement to optimize your resume.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold">Quick Actions</h2>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon
              return (
                <button
                  key={index}
                  onClick={action.action}
                  disabled={action.disabled}
                  className={`p-4 text-left border rounded-lg transition-all hover:shadow-md ${
                    action.disabled 
                      ? 'opacity-50 cursor-not-allowed bg-gray-50' 
                      : 'hover:border-gray-300'
                  }`}
                >
                  <div className={`inline-flex p-2 rounded-lg ${action.bgColor} mb-3`}>
                    <Icon className={`h-5 w-5 ${action.color}`} />
                  </div>
                  <h3 className="font-medium text-gray-900 mb-1">{action.title}</h3>
                  <p className="text-sm text-gray-600">{action.description}</p>
                </button>
              )
            })}
          </div>
        </div>
      </div>
      
      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold">Recent Activity</h2>
        </div>
        <div className="card-content">
          {recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0">
                    {getTypeIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                      {getStatusIcon(activity.status)}
                    </div>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(activity.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No recent activity</p>
              <p className="text-sm">Start by uploading a resume or creating one manually</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Tips and Recommendations */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-semibold">Tips & Recommendations</h2>
        </div>
        <div className="card-content">
          <div className="space-y-3 text-sm">
            <div className="flex items-start">
              <TrendingUp className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
              <p>Aim for an ATS score of 80+ to improve your chances of passing automated screening</p>
            </div>
            <div className="flex items-start">
              <Sparkles className="h-4 w-4 text-purple-500 mt-0.5 mr-2 flex-shrink-0" />
              <p>Use AI enhancement to improve your resume content and keyword optimization</p>
            </div>
            <div className="flex items-start">
              <FileText className="h-4 w-4 text-blue-500 mt-0.5 mr-2 flex-shrink-0" />
              <p>Customize your resume for each job application using different templates</p>
            </div>
            <div className="flex items-start">
              <Download className="h-4 w-4 text-indigo-500 mt-0.5 mr-2 flex-shrink-0" />
              <p>Keep both Word and PDF versions ready for different application requirements</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}