# MedPrint Deployment Guide

This guide will help you deploy your MedPrint application to make it publicly accessible.

## Recommended Deployment Options

### Option 1: Render.com (Recommended - Easiest & Free)

**Advantages:**
- Free tier available
- Easy setup
- Automatic HTTPS
- Supports both frontend and backend
- MongoDB Atlas integration

#### Steps:

1. **Prepare MongoDB Atlas (Free Database)**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create free account and cluster
   - Click "Connect" → "Connect your application"
   - Copy connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
   - Replace `<password>` with your actual password

2. **Push Code to GitHub**
   ```bash
   # If not already a git repository
   git init
   git add .
   git commit -m "Initial commit for deployment"
   
   # Create new repository on GitHub, then:
   git remote add origin https://github.com/YOUR_USERNAME/fingerprint-medical-records.git
   git branch -M main
   git push -u origin main
   ```

3. **Deploy Backend on Render**
   - Go to [Render.com](https://render.com) and sign up
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure:
     - **Name:** `medprint-backend`
     - **Environment:** `Node`
     - **Build Command:** `npm install`
     - **Start Command:** `node server/index.js`
     - **Add Environment Variables:**
       - `MONGODB_URI`: Your MongoDB Atlas connection string
       - `JWT_SECRET`: A secure random string (generate one)
       - `PORT`: `5000`
       - `NODE_ENV`: `production`
   - Click "Create Web Service"
   - Copy the deployed URL (e.g., `https://medprint-backend.onrender.com`)

4. **Deploy Frontend on Render**
   - Click "New +" → "Static Site"
   - Connect same GitHub repository
   - Configure:
     - **Name:** `medprint-frontend`
     - **Build Command:** `cd client && npm install && npm run build`
     - **Publish Directory:** `client/build`
     - **Add Environment Variable:**
       - `REACT_APP_API_URL`: Your backend URL from step 3
   - Click "Create Static Site"

5. **Update Frontend API Calls**
   - You'll need to update the API base URL in your frontend

---

### Option 2: Vercel (Frontend) + Render (Backend)

**Advantages:**
- Vercel is optimized for React apps
- Very fast deployment
- Free tier generous

#### Backend on Render:
- Follow steps 1-3 from Option 1

#### Frontend on Vercel:
1. Go to [Vercel.com](https://vercel.com) and sign up
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** Create React App
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`
   - **Environment Variables:**
     - `REACT_APP_API_URL`: Your Render backend URL
5. Click "Deploy"

---

### Option 3: Railway (Full Stack)

**Advantages:**
- Deploy frontend + backend together
- Simple configuration
- Free tier with $5 credit monthly

1. Go to [Railway.app](https://railway.app)
2. Sign up and create new project
3. Add MongoDB service (or use MongoDB Atlas)
4. Add Node.js service from GitHub
5. Set environment variables
6. Deploy

---

## Required Configuration Changes for Deployment

### 1. Update Backend for Production

Create a new file `server/index.js` if needed, and ensure CORS is configured:

```javascript
// In server/index.js or wherever Express is configured
const cors = require('cors');

const allowedOrigins = [
  'http://localhost:3000',
  'https://your-frontend-domain.vercel.app', // Add your deployed frontend URL
  'https://your-custom-domain.com'
];

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
```

### 2. Update Frontend API Configuration

Create `client/src/config.js`:

```javascript
const config = {
  API_URL: process.env.REACT_APP_API_URL || 'http://localhost:5000'
};

export default config;
```

Then update all API calls to use this config instead of hardcoded URLs.

### 3. Environment Variables Summary

**Backend (.env):**
```
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_very_secure_random_string_here
NODE_ENV=production
```

**Frontend (Vercel/Render):**
```
REACT_APP_API_URL=https://your-backend-url.onrender.com
```

---

## Step-by-Step: Quick Deploy with Render (Complete Guide)

### Phase 1: Prepare Your Code

1. **Create Production-Ready Build Script**
   Add to root `package.json`:
   ```json
   "scripts": {
     "heroku-postbuild": "cd client && npm install && npm run build",
     "start": "node server/index.js"
   }
   ```

2. **Update CORS Settings**
   In `server/index.js`:
   ```javascript
   app.use(cors({
     origin: process.env.CLIENT_URL || 'http://localhost:3000',
     credentials: true
   }));
   ```

3. **Serve Static Files in Production**
   Add to `server/index.js`:
   ```javascript
   if (process.env.NODE_ENV === 'production') {
     app.use(express.static(path.join(__dirname, '../client/build')));
     
     app.get('*', (req, res) => {
       res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
     });
   }
   ```

### Phase 2: Set Up MongoDB Atlas

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create free cluster (M0)
3. Create database user (username + password)
4. Whitelist all IPs: `0.0.0.0/0` (for production, restrict later)
5. Get connection string: `mongodb+srv://<username>:<password>@cluster.mongodb.net/medprint`

### Phase 3: Deploy to Render

1. Create account at https://render.com
2. New → Web Service
3. Connect GitHub repo
4. Settings:
   - **Name:** medprint
   - **Build Command:** `npm install && cd client && npm install && npm run build && cd ..`
   - **Start Command:** `node server/index.js`
   - **Environment Variables:**
     ```
     MONGODB_URI=mongodb+srv://...
     JWT_SECRET=yoursecretkey123
     NODE_ENV=production
     PORT=5000
     ```
5. Click "Create Web Service"
6. Wait for deployment (5-10 minutes first time)

Your app will be live at: `https://medprint-xxx.onrender.com`

---

## Testing Your Deployed Application

1. Visit your deployed URL
2. Try signing up a new user
3. Test fingerprint upload and matching
4. Verify all features work:
   - Patient registration
   - Record viewing
   - PDF export
   - Delete functionality
   - AI features

---

## Custom Domain (Optional)

### Using Render:
1. Go to Settings → Custom Domain
2. Add your domain (e.g., `medprint.yourdomain.com`)
3. Update DNS records with your domain provider
4. Render will automatically provision SSL certificate

### Free Domain Options:
- **Freenom.com** - Free domains (.tk, .ml, .ga, etc.)
- **No-IP.com** - Free dynamic DNS

---

## Security Checklist for Production

- [ ] Use strong JWT_SECRET (32+ characters, random)
- [ ] Enable MongoDB Atlas IP whitelist (specific IPs only)
- [ ] Set up MongoDB database user with limited permissions
- [ ] Use HTTPS (automatic with Render/Vercel)
- [ ] Review CORS settings (only allow your frontend domain)
- [ ] Add rate limiting to prevent abuse
- [ ] Enable MongoDB backups
- [ ] Set up monitoring/alerts

---

## Troubleshooting Common Issues

### Issue: "Cannot connect to MongoDB"
- **Solution:** Check MongoDB Atlas IP whitelist includes `0.0.0.0/0` or Render's IP
- Verify connection string has correct username/password

### Issue: "CORS error"
- **Solution:** Update backend CORS to include your frontend URL
- Check environment variables are set correctly

### Issue: "API calls failing"
- **Solution:** Ensure `REACT_APP_API_URL` is set correctly in frontend
- Check backend is running and accessible

### Issue: "Static files not loading"
- **Solution:** Verify build command ran successfully
- Check static file serving configuration in backend

---

## Cost Estimate

**Free Tier (Recommended for Testing):**
- **MongoDB Atlas:** Free (512MB storage)
- **Render:** Free (sleeps after 15 min inactivity)
- **Vercel:** Free (100GB bandwidth)
- **Total:** $0/month

**Paid Tier (For Production):**
- **MongoDB Atlas:** $9/month (2GB)
- **Render:** $7/month (always-on)
- **Custom Domain:** $10-15/year
- **Total:** ~$16/month

---

## Need Help?

If you need assistance with deployment:
1. Share the specific error messages
2. Check Render/Vercel logs for errors
3. Verify all environment variables are set
4. Test MongoDB connection separately

Good luck with your deployment! 🚀
