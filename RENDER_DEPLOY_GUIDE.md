# Render Deployment Guide - Step by Step

## Option 1: Automatic Deployment (Recommended)

1. **Push your code to GitHub** with the latest changes
2. **Go to Render Dashboard**: https://dashboard.render.com
3. **Create New Web Service**:
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the repository

4. **Configure the service**:
   ```
   Name: ai-resume-builder
   Environment: Node
   Build Command: npm run render-build
   Start Command: npm run render-start
   ```

5. **Set Environment Variables**:
   ```
   NODE_ENV=production
   GEMINI_API_KEY=your_gemini_api_key_here
   ATS_API_KEY=your_ats_api_key (optional)
   ATS_APP_ID=your_ats_app_id (optional)
   ATS_API_URL=https://unify.apideck.com/ats
   ```

6. **Deploy**: Click "Create Web Service"

## Option 2: Manual Build Commands (If Option 1 Fails)

If you get "Missing script: render-build" error, use these manual commands:

**Build Command:**
```bash
npm install && cd client && npm install && npm run build
```

**Start Command:**
```bash
cd server && npm install && NODE_ENV=production npm start
```

## Option 3: Simple YAML Configuration

If both options above fail, use the simple configuration:

1. Rename `render-simple.yaml` to `render.yaml`
2. Push to GitHub
3. Render will auto-detect and use the YAML configuration

## Troubleshooting Common Errors

### Error: "Missing script: render-build"
**Solution**: Use Option 2 (Manual Build Commands) above

### Error: "Build failed"
**Solutions**:
1. Check that all files are pushed to GitHub
2. Verify Node.js version is 18+ in Render settings
3. Try clearing Render's build cache
4. Use the manual build commands (Option 2)

### Error: "App shows 'Not Found'"
**Solutions**:
1. Ensure `NODE_ENV=production` is set in environment variables
2. Check that the client build completed successfully
3. Verify the server is serving static files correctly

### Error: "API calls fail"
**Solutions**:
1. Check environment variables are set correctly
2. Verify API endpoints start with `/api`
3. Check server logs in Render dashboard

## Environment Variables Required

### Required:
- `NODE_ENV=production`

### Optional (for full functionality):
- `GEMINI_API_KEY` - For AI enhancement features
- `ATS_API_KEY` - For external ATS scoring (has built-in fallback)
- `ATS_APP_ID` - For external ATS scoring
- `ATS_API_URL=https://unify.apideck.com/ats`

## Getting API Keys

### Gemini API Key:
1. Go to https://makersuite.google.com/app/apikey
2. Create a new API key
3. Add it as `GEMINI_API_KEY` in Render

### ATS API Key (Optional):
- The system works without this
- Built-in ATS scoring is available as fallback

## Verification Steps

After deployment:

1. **Check the app loads**: Visit your Render URL
2. **Test API health**: Visit `your-app-url.com/api/health`
3. **Test file upload**: Try uploading a PDF resume
4. **Test enhancement**: Try the AI enhancement feature
5. **Test generation**: Try generating a Word/PDF resume

## Performance Notes

- **Free Tier**: App sleeps after 15 minutes of inactivity
- **Cold Start**: Takes 10-30 seconds to wake up
- **Memory**: 512MB limit on free tier
- **Storage**: Ephemeral (files are temporary)

## Support

If you continue to have issues:

1. Check the Render build logs for specific errors
2. Verify all files are committed and pushed to GitHub
3. Try the manual build commands (Option 2)
4. Consider upgrading to a paid Render plan for better performance

The app should work immediately once deployed with minimal configuration needed.