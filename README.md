# AI-Powered Resume Builder & ATS Optimization Agent

## Project Overview
An intelligent AI agent designed to help users create ATS-optimized resumes with professional formatting and enhanced readability.

## Features
- Resume upload (PDF/Word) or manual entry
- ATS scoring and optimization
- AI-powered content enhancement using OpenAI/Gemini
- Professional LaTeX templates
- Word and PDF export
- Score tracking and comparison

## Tech Stack
- **Frontend**: React with Vite
- **Backend**: Node.js with Express
- **AI**: OpenAI GPT API
- **Document Processing**: pdf-parse, mammoth
- **Template Engine**: LaTeX
- **Database**: JSON files (for MVP)

## Quick Start

### Installation
```bash
npm run install-all
```

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

## Project Structure
```
├── client/          # React frontend
├── server/          # Node.js backend
├── shared/          # Shared utilities
├── templates/       # LaTeX resume templates
└── docs/           # Documentation
```

## API Endpoints
- `POST /api/upload` - Upload resume file
- `POST /api/parse` - Parse resume data
- `POST /api/ats-score` - Get ATS score
- `POST /api/enhance` - AI content enhancement
- `POST /api/generate` - Generate resume
- `GET /api/templates` - Get available templates

## Environment Variables
```
OPENAI_API_KEY=your_openai_key
ATS_API_KEY=your_ats_api_key
PORT=5000
```