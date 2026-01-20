import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useNavigate } from 'react-router-dom'
import { Upload as UploadIcon, FileText, AlertCircle, CheckCircle } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useResume } from '../context/ResumeContext'
import { resumeAPI } from '../services/api'

export default function Upload() {
  const navigate = useNavigate()
  const { setLoading, setResumeData, setUploadedFile, setError } = useResume()
  const [uploadStatus, setUploadStatus] = useState(null)
  
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return
    
    setLoading(true)
    setUploadStatus('uploading')
    
    try {
      // Upload file
      const uploadResult = await resumeAPI.uploadFile(file)
      setUploadedFile(uploadResult.file)
      setUploadStatus('parsing')
      
      // Parse file
      const parseResult = await resumeAPI.parseFile(
        uploadResult.file.path,
        uploadResult.file.mimetype
      )
      
      setResumeData(parseResult.data)
      setUploadStatus('success')
      
      toast.success('Resume uploaded and parsed successfully!')
      
      // Navigate to enhancement page after a short delay
      setTimeout(() => {
        navigate('/enhance')
      }, 1500)
      
    } catch (error) {
      console.error('Upload error:', error)
      setError(error.error || 'Failed to upload and parse resume')
      setUploadStatus('error')
      toast.error('Failed to process resume. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [setLoading, setResumeData, setUploadedFile, setError, navigate])
  
  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024 // 10MB
  })
  
  const getStatusIcon = () => {
    switch (uploadStatus) {
      case 'uploading':
        return <UploadIcon className="h-8 w-8 text-blue-600 animate-pulse" />
      case 'parsing':
        return <FileText className="h-8 w-8 text-yellow-600 animate-pulse" />
      case 'success':
        return <CheckCircle className="h-8 w-8 text-green-600" />
      case 'error':
        return <AlertCircle className="h-8 w-8 text-red-600" />
      default:
        return <UploadIcon className="h-12 w-12 text-gray-400" />
    }
  }
  
  const getStatusMessage = () => {
    switch (uploadStatus) {
      case 'uploading':
        return 'Uploading your resume...'
      case 'parsing':
        return 'Parsing resume content...'
      case 'success':
        return 'Resume processed successfully! Redirecting...'
      case 'error':
        return 'Error processing resume. Please try again.'
      default:
        return null
    }
  }
  
  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Upload Your Resume</h1>
        <p className="mt-2 text-gray-600">
          Upload your existing resume in PDF or Word format to get started
        </p>
      </div>
      
      <div className="card">
        <div className="card-content p-8">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
              isDragActive && !isDragReject
                ? 'border-blue-500 bg-blue-50'
                : isDragReject
                ? 'border-red-500 bg-red-50'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <input {...getInputProps()} />
            
            <div className="flex flex-col items-center space-y-4">
              {getStatusIcon()}
              
              {uploadStatus ? (
                <div className="text-center">
                  <p className="text-lg font-medium text-gray-900">
                    {getStatusMessage()}
                  </p>
                  {uploadStatus === 'uploading' || uploadStatus === 'parsing' ? (
                    <div className="mt-4 w-64 bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full animate-pulse w-1/2"></div>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="text-center">
                  {isDragActive ? (
                    <p className="text-lg font-medium text-blue-600">
                      Drop your resume here...
                    </p>
                  ) : (
                    <>
                      <p className="text-lg font-medium text-gray-900">
                        Drag and drop your resume here
                      </p>
                      <p className="text-gray-500">or click to browse files</p>
                    </>
                  )}
                  
                  <div className="mt-4 text-sm text-gray-500">
                    <p>Supported formats: PDF, DOC, DOCX</p>
                    <p>Maximum file size: 10MB</p>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {isDragReject && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <div className="flex">
                <AlertCircle className="h-5 w-5 text-red-400" />
                <div className="ml-3">
                  <p className="text-sm text-red-800">
                    File type not supported. Please upload a PDF, DOC, or DOCX file.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-8 text-center">
        <p className="text-gray-600 mb-4">
          Don't have a resume to upload?
        </p>
        <button
          onClick={() => navigate('/manual')}
          className="btn-outline"
        >
          Create from scratch
        </button>
      </div>
      
      {/* Tips Section */}
      <div className="mt-12 card">
        <div className="card-header">
          <h3 className="text-lg font-semibold">Tips for best results</h3>
        </div>
        <div className="card-content">
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
              Use a well-formatted resume with clear sections
            </li>
            <li className="flex items-start">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
              Ensure text is selectable (not scanned images)
            </li>
            <li className="flex items-start">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
              Include standard sections: Experience, Education, Skills
            </li>
            <li className="flex items-start">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
              Avoid complex layouts or graphics that may not parse correctly
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}