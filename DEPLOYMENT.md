# AI Resume Builder - Deployment Guide

## Render Deployment (Recommended)

### 1. Quick Deploy to Render

1. **Fork/Clone this repository** to your GitHub account

2. **Connect to Render:**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

3. **Configure the service:**
   - **Name:** `ai-resume-builder`
   - **Environment:** `Node`
   - **Build Command:** `npm run render-build`
   - **Start Command:** `npm run render-start`
   - **Plan:** Free (or paid for better performance)

4. **Set Environment Variables:**
   ```
   NODE_ENV=production
   PORT=10000
   GEMINI_API_KEY=your_gemini_api_key_here
   ATS_API_KEY=your_ats_api_key (optional)
   ATS_APP_ID=your_ats_app_id (optional)
   ATS_API_URL=https://unify.apideck.com/ats
   ```

5. **Deploy:** Click "Create Web Service"

### 2. Alternative: Manual Render Setup

If you prefer manual configuration, use the included `render.yaml`:

```bash
# The render.yaml file is already configured
# Just push to your repository and Render will auto-detect it
```

## Local Development

### 1. Installation
```bash
# Clone the repository
git clone <your-repo-url>
cd ai-resume-builder

# Install dependencies
npm run install-all
```

### 2. Environment Setup
```bash
# Create server/.env file
cp server/.env.example server/.env

# Edit server/.env and add your API keys
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Development
```bash
# Start development servers (both frontend and backend)
npm run dev

# Frontend: http://localhost:3001
# Backend: http://localhost:8888
```

### 4. Production Build (Local)
```bash
# Build the client
npm run build

# Start production server
NODE_ENV=production npm start
```

## API Keys Required

### Gemini API Key (Required for AI Enhancement)
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to environment variables as `GEMINI_API_KEY`

### ATS API Key (Optional)
- The system has a built-in ATS scoring algorithm
- External ATS API is optional for enhanced scoring
- Add `ATS_API_KEY` and `ATS_API_URL` if available

## Deployment Architecture

### Production Setup (Render)
```
Internet → Render Load Balancer → Node.js Server
                                      ↓
                              Serves React App + API
                                      ↓
                              File Storage (uploads/output)
```

### Development Setup
```
Frontend (Vite) → Proxy → Backend (Express)
http://localhost:3001 → http://localhost:8888
```

## System Requirements

- Node.js 18+ 
- npm 8+
- 512MB RAM minimum (1GB recommended)
- 1GB disk space

## Features Working Out of the Box

✅ **File Upload & Parsing** - PDF/Word resume parsing  
✅ **Manual Entry** - Complete form-based resume creation  
✅ **ATS Scoring** - Internal algorithm (no external API needed)  
✅ **AI Enhancement** - Requires Gemini API key  
✅ **Professional Templates** - Multiple built-in templates  
✅ **Multi-format Export** - Word, PDF, LaTeX generation  
✅ **Dashboard** - Progress tracking and file management  
✅ **SPA Routing** - Proper client-side routing support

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
- `GET /api/health` - Health check

## Troubleshooting Deployment

## Troubleshooting Deployment

### Render-Specific Issues

1. **Build fails with "Missing script: render-build":**
   ```bash
   # Solution 1: Use the updated package.json with render-build script
   # Make sure you've pushed the latest changes to GitHub
   
   # Solution 2: Use manual build commands in Render dashboard:
   # Build Command: npm install && cd client && npm install && npm run build
   # Start Command: cd server && npm install && NODE_ENV=production npm start
   
   # Solution 3: Use the render-simple.yaml configuration
   # Rename render-simple.yaml to render.yaml and redeploy
   ```

2. **Build fails during dependency installation:**
   ```bash
   # Check Node.js version in Render (should be 18+)
   # Verify all package.json files are valid JSON
   # Try clearing Render's build cache
   ```

3. **App shows "Not Found":**
   - This is fixed by the SPA fallback in server/index.js
   - Ensure `NODE_ENV=production` is set
   - Check that client build completed successfully

4. **API calls fail:**
   - Verify environment variables are set in Render
   - Check that API endpoints start with `/api`
   - Review server logs in Render dashboard

5. **File uploads don't work:**
   - Render has ephemeral storage
   - Files are temporary and will be lost on restart
   - Consider using external storage (AWS S3) for production

### Common Issues

1. **Port conflicts (local development):**
   ```bash
   # Kill processes on ports
   lsof -ti:3001 | xargs kill -9
   lsof -ti:8888 | xargs kill -9
   ```

2. **Environment variables not loading:**
   - Check `.env` file location (should be in `server/` directory)
   - Verify variable names match exactly
   - Restart server after changes

3. **Build errors:**
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules client/node_modules server/node_modules
   npm run install-all
   ```

## Performance Optimization

### For Production
- Enable gzip compression
- Use CDN for static assets
- Implement caching for API responses
- Monitor memory usage (Render free tier has limits)

### For Render Free Tier
- App sleeps after 15 minutes of inactivity
- Cold start takes 10-30 seconds
- 512MB RAM limit
- Consider upgrading for better performance

## Security Considerations

- File uploads restricted to PDF/Word formats
- File size limits enforced (10MB default)
- Input validation on all API endpoints
- Environment variables for sensitive data
- CORS configured appropriately
- SPA routing security (no sensitive routes exposed)

## Monitoring

- Health check: `GET /api/health`
- Render provides built-in monitoring
- Check logs in Render dashboard
- Set up alerts for downtime

## Scaling Considerations

For high-traffic deployment:
1. Upgrade Render plan for better performance
2. Use external file storage (AWS S3, Cloudinary)
3. Implement database for resume data persistence
4. Add Redis for caching
5. Consider microservices architecture

## Support

The system is designed to work immediately with minimal configuration. The only required external dependency is the Gemini API key for AI enhancement features.

### Quick Links
- [Render Dashboard](https://dashboard.render.com)
- [Google AI Studio](https://makersuite.google.com/app/apikey)
- [GitHub Repository](https://github.com/your-username/ai-resume-builder)