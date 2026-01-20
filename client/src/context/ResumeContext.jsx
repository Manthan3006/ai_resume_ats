import React, { createContext, useContext, useReducer } from 'react'

const ResumeContext = createContext()

const initialState = {
  resumeData: {
    sections: {
      personalInfo: {
        name: '',
        email: '',
        phone: '',
        summary: ''
      },
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: []
    }
  },
  atsScore: null,
  selectedTemplate: 'modern',
  uploadedFile: null,
  enhancedData: null,
  generatedFiles: [],
  loading: false,
  error: null
}

function resumeReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false }
    
    case 'SET_RESUME_DATA':
      return { ...state, resumeData: action.payload, error: null }
    
    case 'UPDATE_SECTION':
      return {
        ...state,
        resumeData: {
          ...state.resumeData,
          sections: {
            ...state.resumeData.sections,
            [action.section]: action.payload
          }
        }
      }
    
    case 'SET_UPLOADED_FILE':
      return { ...state, uploadedFile: action.payload }
    
    case 'SET_ATS_SCORE':
      return { ...state, atsScore: action.payload }
    
    case 'SET_ENHANCED_DATA':
      return { ...state, enhancedData: action.payload }
    
    case 'SET_SELECTED_TEMPLATE':
      return { ...state, selectedTemplate: action.payload }
    
    case 'ADD_GENERATED_FILE':
      return {
        ...state,
        generatedFiles: [...state.generatedFiles, action.payload]
      }
    
    case 'CLEAR_DATA':
      return initialState
    
    default:
      return state
  }
}

export function ResumeProvider({ children }) {
  const [state, dispatch] = useReducer(resumeReducer, initialState)
  
  const actions = {
    setLoading: (loading) => dispatch({ type: 'SET_LOADING', payload: loading }),
    setError: (error) => dispatch({ type: 'SET_ERROR', payload: error }),
    setResumeData: (data) => dispatch({ type: 'SET_RESUME_DATA', payload: data }),
    updateSection: (section, data) => dispatch({ type: 'UPDATE_SECTION', section, payload: data }),
    setUploadedFile: (file) => dispatch({ type: 'SET_UPLOADED_FILE', payload: file }),
    setATSScore: (score) => dispatch({ type: 'SET_ATS_SCORE', payload: score }),
    setEnhancedData: (data) => dispatch({ type: 'SET_ENHANCED_DATA', payload: data }),
    setSelectedTemplate: (template) => dispatch({ type: 'SET_SELECTED_TEMPLATE', payload: template }),
    addGeneratedFile: (file) => dispatch({ type: 'ADD_GENERATED_FILE', payload: file }),
    clearData: () => dispatch({ type: 'CLEAR_DATA' })
  }
  
  return (
    <ResumeContext.Provider value={{ ...state, ...actions }}>
      {children}
    </ResumeContext.Provider>
  )
}

export function useResume() {
  const context = useContext(ResumeContext)
  if (!context) {
    throw new Error('useResume must be used within a ResumeProvider')
  }
  return context
}