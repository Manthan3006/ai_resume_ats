import React from 'react'
import { Link } from 'react-router-dom'
import { Upload, Edit, Sparkles, BarChart3, Download, CheckCircle } from 'lucide-react'

const features = [
  {
    name: 'Smart Resume Parsing',
    description: 'Upload your existing resume in PDF or Word format and let our AI extract and structure your information.',
    icon: Upload,
    color: 'text-blue-600'
  },
  {
    name: 'Manual Entry',
    description: 'Enter your details manually with our intuitive form interface for complete control.',
    icon: Edit,
    color: 'text-green-600'
  },
  {
    name: 'AI Enhancement',
    description: 'Leverage AI to improve your content with better phrasing, keywords, and impact statements.',
    icon: Sparkles,
    color: 'text-purple-600'
  },
  {
    name: 'ATS Optimization',
    description: 'Get real-time ATS scores and suggestions to ensure your resume passes automated screening.',
    icon: BarChart3,
    color: 'text-orange-600'
  },
  {
    name: 'Professional Templates',
    description: 'Choose from multiple professionally designed templates optimized for different industries.',
    icon: Download,
    color: 'text-red-600'
  },
  {
    name: 'Multiple Formats',
    description: 'Export your optimized resume in Word, PDF, or LaTeX formats for maximum compatibility.',
    icon: CheckCircle,
    color: 'text-indigo-600'
  }
]

const steps = [
  {
    step: '1',
    title: 'Upload or Enter',
    description: 'Start by uploading your existing resume or entering your information manually.'
  },
  {
    step: '2',
    title: 'AI Enhancement',
    description: 'Let our AI analyze and enhance your content for better impact and ATS compatibility.'
  },
  {
    step: '3',
    title: 'Choose Template',
    description: 'Select from professional templates designed for your industry and career level.'
  },
  {
    step: '4',
    title: 'Generate & Download',
    description: 'Get your optimized resume in multiple formats ready for job applications.'
  }
]

export default function Home() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
          AI-Powered Resume Builder
        </h1>
        <p className="mt-6 text-lg leading-8 text-gray-600 max-w-3xl mx-auto">
          Create ATS-optimized resumes with professional formatting and AI-enhanced content. 
          Stand out from the competition with resumes that pass automated screening and impress hiring managers.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Link
            to="/upload"
            className="btn-primary"
          >
            Get Started
          </Link>
          <Link
            to="/templates"
            className="btn-outline"
          >
            View Templates
          </Link>
        </div>
      </div>
      
      {/* Features Grid */}
      <div className="py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            Everything you need to build the perfect resume
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Our comprehensive platform combines AI technology with professional design
          </p>
        </div>
        
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <div key={feature.name} className="card">
                <div className="card-header">
                  <div className={`inline-flex p-3 rounded-lg ${feature.color} bg-opacity-10`}>
                    <Icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {feature.name}
                  </h3>
                </div>
                <div className="card-content">
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      
      {/* How it Works */}
      <div className="py-12 bg-gray-50 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 rounded-lg">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            How it works
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Four simple steps to create your perfect resume
          </p>
        </div>
        
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div key={step.step} className="text-center">
              <div className="flex items-center justify-center w-12 h-12 mx-auto bg-blue-600 text-white rounded-full text-lg font-bold mb-4">
                {step.step}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {step.title}
              </h3>
              <p className="text-gray-600">
                {step.description}
              </p>
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-6 left-1/2 w-full h-0.5 bg-gray-300 transform translate-x-6" />
              )}
            </div>
          ))}
        </div>
      </div>
      
      {/* CTA Section */}
      <div className="text-center py-12">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900">
          Ready to build your perfect resume?
        </h2>
        <p className="mt-4 text-lg text-gray-600">
          Join thousands of job seekers who have improved their chances with our AI-powered platform
        </p>
        <div className="mt-8 flex items-center justify-center gap-x-6">
          <Link
            to="/upload"
            className="btn-primary text-lg px-8 py-3"
          >
            Start Building Now
          </Link>
          <Link
            to="/dashboard"
            className="btn-outline text-lg px-8 py-3"
          >
            View Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}