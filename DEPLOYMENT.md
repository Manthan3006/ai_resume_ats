# AI Resume Builder - Deployment Guide

## Quick Start

### 1. Installation
```bash
# Clone or extract the project
# Run the installation script
./install.sh

# Or install manually:
npm run install-all
```

### 2. Environment Setup
```bash
# Edit server/.env and add your API keys
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Development
```bash
# Start development servers (both frontend and backend)
npm run dev

# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

### 4. Production Build
```bash
# Build the client
npm run build

# Start production server
npm start
```

## API Keys Required

### Gemini API Key (Required for AI Enhancement)
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to `server/.env` as `GEMINI_API_KEY`

### ATS API Key (Optional)
- The system has a built-in ATS scoring algorithm
- External ATS API is optional for enhanced scoring
- Add `ATS_API_KEY` and `ATS_API_URL` to `server/.env` if available

## System Requirements

- Node.js 16+ 
- npm 8+
- 2GB RAM minimum
- 1GB disk space

## Features Working Out of the Box

✅ **File Upload & Parsing** - PDF/Word resume parsing  
✅ **Manual Entry** - Complete form-based resume creation  
✅ **ATS Scoring** - Internal algorithm (no external API needed)  
✅ **AI Enhancement** - Requires Gemini API key  
✅ **Professional Templates** - 5 built-in templates  
✅ **Multi-format Export** - Word, PDF, LaTeX generation  
✅ **Dashboard** - Progress tracking and file management  

## Architecture

```
├── client/          # React frontend (Vite)
├── server/          # Node.js backend (Express)
├── templates/       # LaTeX resume templates
├── uploads/         # Uploaded resume files
├── output/          # Generated resume files
└── shared/          # Shared utilities
```

## API Endpoints

- `POST /api/upload` - Upload resume file
- `POST /api/parse/file` - Parse uploaded file
- `POST /api/parse/manual` - Process manual entry
- `POST /api/ats/score` - Calculate ATS score
- `POST /api/enhance` - AI content enhancement
- `GET /api/templates` - Get available templates
- `POST /api/generate/word` - Generate Word resume
- `POST /api/generate/pdf` - Generate PDF resume
- `POST /api/generate/latex` - Generate LaTeX source

## Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Change ports in package.json scripts or kill existing processes
   lsof -ti:3000 | xargs kill -9
   lsof -ti:5000 | xargs kill -9
   ```

2. **File upload fails**
   - Check `uploads/` directory exists and is writable
   - Verify file size limits in server configuration

3. **PDF generation fails**
   - Ensure `html-pdf` dependencies are installed
   - Check `output/` directory permissions

4. **AI enhancement not working**
   - Verify Gemini API key is correct in `.env`
   - Check API key has sufficient quota

### Performance Optimization

- Use PM2 for production deployment
- Enable gzip compression
- Implement Redis caching for ATS scores
- Use CDN for static assets

## Security Considerations

- File uploads are restricted to PDF/Word formats
- File size limits enforced (10MB default)
- Input validation on all API endpoints
- Environment variables for sensitive data
- CORS configured for frontend domain

## Monitoring

- Health check endpoint: `GET /api/health`
- Error logging to console (configure external logging as needed)
- File cleanup for old uploads/outputs (implement as needed)

## Scaling

For high-traffic deployment:
1. Use load balancer (nginx)
2. Separate file storage (AWS S3)
3. Database for resume data (MongoDB/PostgreSQL)
4. Queue system for AI processing (Redis/Bull)
5. Microservices architecture

## Support

The system is designed to work immediately with minimal configuration. The only required external dependency is the Gemini API key for AI enhancement features.