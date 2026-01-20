import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Save } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useResume } from '../context/ResumeContext'
import { resumeAPI } from '../services/api'

export default function ManualEntry() {
  const navigate = useNavigate()
  const { resumeData, setLoading, setResumeData, updateSection } = useResume()
  const [formData, setFormData] = useState(resumeData.sections)
  
  const handlePersonalInfoChange = (field, value) => {
    const updated = { ...formData.personalInfo, [field]: value }
    setFormData({ ...formData, personalInfo: updated })
  }
  
  const handleArrayFieldChange = (section, index, field, value) => {
    const updated = [...formData[section]]
    updated[index] = { ...updated[index], [field]: value }
    setFormData({ ...formData, [section]: updated })
  }
  
  const addArrayItem = (section, template) => {
    const updated = [...formData[section], template]
    setFormData({ ...formData, [section]: updated })
  }
  
  const removeArrayItem = (section, index) => {
    const updated = formData[section].filter((_, i) => i !== index)
    setFormData({ ...formData, [section]: updated })
  }
  
  const handleSkillsChange = (value) => {
    const skills = value.split(',').map(skill => skill.trim()).filter(Boolean)
    setFormData({ ...formData, skills })
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const result = await resumeAPI.parseManual(formData)
      setResumeData(result.data)
      toast.success('Resume data saved successfully!')
      navigate('/enhance')
    } catch (error) {
      console.error('Save error:', error)
      toast.error('Failed to save resume data')
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Enter Your Resume Details</h1>
        <p className="mt-2 text-gray-600">
          Fill in your information to create a professional resume
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Personal Information */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-xl font-semibold">Personal Information</h2>
          </div>
          <div className="card-content space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.personalInfo.name || ''}
                  onChange={(e) => handlePersonalInfoChange('name', e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label">Email *</label>
                <input
                  type="email"
                  className="input"
                  value={formData.personalInfo.email || ''}
                  onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Phone</label>
                <input
                  type="tel"
                  className="input"
                  value={formData.personalInfo.phone || ''}
                  onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="label">Professional Summary</label>
              <textarea
                className="textarea"
                rows={4}
                value={formData.personalInfo.summary || ''}
                onChange={(e) => handlePersonalInfoChange('summary', e.target.value)}
                placeholder="Brief overview of your professional background and key achievements..."
              />
            </div>
          </div>
        </div>
        
        {/* Experience */}
        <div className="card">
          <div className="card-header">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Work Experience</h2>
              <button
                type="button"
                onClick={() => addArrayItem('experience', {
                  company: '',
                  position: '',
                  duration: '',
                  details: ''
                })}
                className="btn-outline flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Experience
              </button>
            </div>
          </div>
          <div className="card-content space-y-6">
            {formData.experience.map((exp, index) => (
              <div key={index} className="border rounded-lg p-4 relative">
                <button
                  type="button"
                  onClick={() => removeArrayItem('experience', index)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="label">Job Title</label>
                    <input
                      type="text"
                      className="input"
                      value={exp.position || ''}
                      onChange={(e) => handleArrayFieldChange('experience', index, 'position', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label">Company</label>
                    <input
                      type="text"
                      className="input"
                      value={exp.company || ''}
                      onChange={(e) => handleArrayFieldChange('experience', index, 'company', e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="mb-4">
                  <label className="label">Duration</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., Jan 2020 - Present"
                    value={exp.duration || ''}
                    onChange={(e) => handleArrayFieldChange('experience', index, 'duration', e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="label">Job Description & Achievements</label>
                  <textarea
                    className="textarea"
                    rows={4}
                    value={exp.details || ''}
                    onChange={(e) => handleArrayFieldChange('experience', index, 'details', e.target.value)}
                    placeholder="Describe your responsibilities and key achievements..."
                  />
                </div>
              </div>
            ))}
            
            {formData.experience.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <p>No work experience added yet.</p>
                <button
                  type="button"
                  onClick={() => addArrayItem('experience', {
                    company: '',
                    position: '',
                    duration: '',
                    details: ''
                  })}
                  className="btn-primary mt-2"
                >
                  Add Your First Job
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Education */}
        <div className="card">
          <div className="card-header">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Education</h2>
              <button
                type="button"
                onClick={() => addArrayItem('education', {
                  institution: '',
                  degree: '',
                  year: '',
                  details: ''
                })}
                className="btn-outline flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Education
              </button>
            </div>
          </div>
          <div className="card-content space-y-6">
            {formData.education.map((edu, index) => (
              <div key={index} className="border rounded-lg p-4 relative">
                <button
                  type="button"
                  onClick={() => removeArrayItem('education', index)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="label">Degree</label>
                    <input
                      type="text"
                      className="input"
                      value={edu.degree || ''}
                      onChange={(e) => handleArrayFieldChange('education', index, 'degree', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label">Institution</label>
                    <input
                      type="text"
                      className="input"
                      value={edu.institution || ''}
                      onChange={(e) => handleArrayFieldChange('education', index, 'institution', e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="mb-4">
                  <label className="label">Year</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., 2020 or 2018-2022"
                    value={edu.year || ''}
                    onChange={(e) => handleArrayFieldChange('education', index, 'year', e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="label">Additional Details (Optional)</label>
                  <textarea
                    className="textarea"
                    rows={2}
                    value={edu.details || ''}
                    onChange={(e) => handleArrayFieldChange('education', index, 'details', e.target.value)}
                    placeholder="GPA, relevant coursework, honors, etc."
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Skills */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-xl font-semibold">Skills</h2>
          </div>
          <div className="card-content">
            <div>
              <label className="label">Technical Skills</label>
              <textarea
                className="textarea"
                rows={3}
                value={formData.skills.join(', ')}
                onChange={(e) => handleSkillsChange(e.target.value)}
                placeholder="JavaScript, React, Node.js, Python, AWS, etc. (separate with commas)"
              />
              <p className="text-sm text-gray-500 mt-1">
                Separate skills with commas. Include programming languages, frameworks, tools, and technologies.
              </p>
            </div>
          </div>
        </div>
        
        {/* Projects */}
        <div className="card">
          <div className="card-header">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Projects (Optional)</h2>
              <button
                type="button"
                onClick={() => addArrayItem('projects', {
                  name: '',
                  description: '',
                  technologies: []
                })}
                className="btn-outline flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Project
              </button>
            </div>
          </div>
          <div className="card-content space-y-6">
            {formData.projects.map((project, index) => (
              <div key={index} className="border rounded-lg p-4 relative">
                <button
                  type="button"
                  onClick={() => removeArrayItem('projects', index)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                
                <div className="mb-4">
                  <label className="label">Project Name</label>
                  <input
                    type="text"
                    className="input"
                    value={project.name || ''}
                    onChange={(e) => handleArrayFieldChange('projects', index, 'name', e.target.value)}
                  />
                </div>
                
                <div className="mb-4">
                  <label className="label">Description</label>
                  <textarea
                    className="textarea"
                    rows={3}
                    value={project.description || ''}
                    onChange={(e) => handleArrayFieldChange('projects', index, 'description', e.target.value)}
                    placeholder="Describe the project, your role, and key achievements..."
                  />
                </div>
                
                <div>
                  <label className="label">Technologies Used</label>
                  <input
                    type="text"
                    className="input"
                    value={project.technologies?.join(', ') || ''}
                    onChange={(e) => {
                      const techs = e.target.value.split(',').map(t => t.trim()).filter(Boolean)
                      handleArrayFieldChange('projects', index, 'technologies', techs)
                    }}
                    placeholder="React, Node.js, MongoDB, etc. (separate with commas)"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Submit Button */}
        <div className="flex justify-center space-x-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-outline"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary flex items-center"
          >
            <Save className="h-4 w-4 mr-2" />
            Save & Continue
          </button>
        </div>
      </form>
    </div>
  )
}