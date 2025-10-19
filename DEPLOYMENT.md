# Deployment Guide for dubHacks25

This guide covers deploying the application to production using Vercel (frontend) and Railway (backend).

## Architecture

- **Frontend**: Next.js app deployed to Vercel
- **Backend**: Flask API deployed to Railway or similar Python hosting service
- The frontend makes API calls to the backend via proxy routes

## Prerequisites

1. GitHub account
2. Vercel account (https://vercel.com)
3. Railway account (https://railway.app) or alternative Python hosting
4. All required API keys:
   - `ANTHROPIC_API_KEY`
   - `ELEVENLABS_API_KEY`
   - `STRIPE_SECRET_KEY` (if using Stripe)

## Part 1: Deploy Flask Backend to Railway

### Step 1: Prepare the Repository

1. Ensure all Python files are in the root directory
2. `requirements.txt` includes all dependencies (including `gunicorn`)
3. `.env` file is in `.gitignore` (never commit secrets!)

### Step 2: Deploy to Railway

1. Go to https://railway.app
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your `dubHacks25` repository
4. Railway will auto-detect it's a Python app

### Step 3: Configure Environment Variables

In Railway dashboard, add these environment variables:

```
ANTHROPIC_API_KEY=your_anthropic_key_here
ELEVENLABS_API_KEY=your_elevenlabs_key_here
STRIPE_SECRET_KEY=your_stripe_key_here
FLASK_ENV=production
PORT=5000
```

### Step 4: Configure Start Command

In Railway settings → Deploy:
- **Start Command**: `gunicorn app:app --bind 0.0.0.0:$PORT`

### Step 5: Get Your Backend URL

After deployment, Railway will give you a URL like:
```
https://dubhacks25-production.up.railway.app
```

**Save this URL** - you'll need it for the frontend deployment.

## Part 2: Deploy Next.js Frontend to Vercel

### Step 1: Prepare the Frontend

1. Navigate to the `dubhacks25` subdirectory
2. Ensure `vercel.json` is present (already created)
3. Ensure `.env.example` exists for reference

### Step 2: Deploy to Vercel

1. Go to https://vercel.com
2. Click "Add New Project"
3. Import your GitHub repository
4. **Important**: Set the root directory to `dubhacks25` (the Next.js app folder)

### Step 3: Configure Build Settings

Vercel should auto-detect Next.js, but verify:
- **Framework Preset**: Next.js
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

### Step 4: Configure Environment Variables

In Vercel project settings → Environment Variables, add:

```
FLASK_API_URL=https://your-railway-backend-url.up.railway.app
NEXT_PUBLIC_API_URL=https://your-railway-backend-url.up.railway.app
```

Replace `your-railway-backend-url` with your actual Railway URL from Part 1, Step 5.

### Step 5: Deploy

Click "Deploy" and wait for the build to complete.

Your frontend will be available at:
```
https://your-project-name.vercel.app
```

## Part 3: Post-Deployment Configuration

### Update CORS Settings

Make sure your Flask backend (`app.py`) has the correct CORS configuration:

```python
CORS(app, origins=[
    "https://your-project-name.vercel.app",
    "http://localhost:3000"  # for local development
])
```

### Test the Deployment

1. Visit your Vercel URL
2. Test the following features:
   - Card scanning
   - Collection display
   - Wishlist functionality
   - Voice conversation (ElevenLabs integration)
   - Budget management

### Monitor Logs

- **Frontend logs**: Vercel dashboard → your project → Logs
- **Backend logs**: Railway dashboard → your project → Deployments → View Logs

## Troubleshooting

### Frontend can't reach backend

**Problem**: API calls fail with CORS or connection errors

**Solutions**:
1. Verify `FLASK_API_URL` environment variable in Vercel
2. Check Railway backend is running (not sleeping/crashed)
3. Verify CORS settings in Flask `app.py`
4. Check Railway logs for errors

### Build fails on Vercel

**Problem**: "Module not found" or build errors

**Solutions**:
1. Ensure root directory is set to `dubhacks25`
2. Run `npm run build` locally first to catch errors
3. Check all imports use correct paths
4. Verify `package.json` has all dependencies

### Backend crashes on Railway

**Problem**: Flask app won't start or crashes

**Solutions**:
1. Check Railway logs for Python errors
2. Verify all environment variables are set
3. Ensure `requirements.txt` has all dependencies
4. Check for missing files (pickle files, etc.)

### ElevenLabs conversation doesn't work

**Problem**: Voice conversation fails to start

**Note**: ElevenLabs conversational AI with `DefaultAudioInterface()` requires microphone/speaker access, which won't work in serverless environments. You may need to:
1. Implement browser-based audio capture
2. Use ElevenLabs WebSocket API for browser integration
3. Or disable this feature for production deployment

## Environment Variables Reference

### Backend (Railway)

| Variable | Description | Required |
|----------|-------------|----------|
| `ANTHROPIC_API_KEY` | API key for Claude | Yes |
| `ELEVENLABS_API_KEY` | API key for ElevenLabs voice | Yes |
| `STRIPE_SECRET_KEY` | Stripe API key for payments | Optional |
| `FLASK_ENV` | Set to `production` | Yes |
| `PORT` | Port number (Railway sets automatically) | No |

### Frontend (Vercel)

| Variable | Description | Required |
|----------|-------------|----------|
| `FLASK_API_URL` | URL of deployed Flask backend | Yes |
| `NEXT_PUBLIC_API_URL` | Public API URL (for client-side) | Yes |

## Alternative Backend Hosting Options

If you prefer not to use Railway, here are alternatives:

1. **Render.com**
   - Similar to Railway
   - Free tier available
   - Good Python support

2. **Heroku**
   - Classic PaaS
   - Requires Procfile: `web: gunicorn app:app`
   - Free tier discontinued, paid plans available

3. **Google Cloud Run**
   - Serverless containers
   - Requires Dockerfile
   - Pay-per-use pricing

4. **AWS Elastic Beanstalk**
   - Full AWS integration
   - More complex setup
   - Good for scalability

## Continuous Deployment

Both Vercel and Railway support automatic deployments:

- **Push to `main` branch** → Automatic deployment
- **Create Pull Request** → Preview deployment
- **Merge PR** → Production deployment

## Cost Estimates

### Free Tiers

- **Vercel**: 100GB bandwidth/month
- **Railway**: $5 free credit/month
- **ElevenLabs**: Limited free tier
- **Anthropic**: Pay-per-use

### Estimated Monthly Cost

For a small project:
- Frontend (Vercel): $0 (within free tier)
- Backend (Railway): $5-10/month
- ElevenLabs API: Variable based on usage
- Anthropic API: Variable based on usage

## Security Best Practices

1. ✅ Never commit `.env` files
2. ✅ Use environment variables for all secrets
3. ✅ Enable HTTPS only (both platforms do this automatically)
4. ✅ Implement rate limiting on API endpoints
5. ✅ Validate all user inputs
6. ✅ Keep dependencies updated

## Support

For issues:
1. Check logs in Vercel/Railway dashboards
2. Review this guide's troubleshooting section
3. Check GitHub repository issues
4. Contact platform support (Vercel/Railway)

## Next Steps

After successful deployment:
1. Set up custom domain (optional)
2. Configure monitoring/analytics
3. Set up error tracking (Sentry, etc.)
4. Implement caching strategies
5. Add database for persistent storage (if needed)

---

**Last Updated**: 2025-10-19
