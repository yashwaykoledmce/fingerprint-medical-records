# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Development Commands

### Setup
```bash
# Install all dependencies (root + client)
npm run install-all

# Set up environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

### Running the Application
```bash
# Run both frontend and backend concurrently
npm run dev

# Run backend only (from root)
npm run server

# Run frontend only (from root)
npm run client

# Run frontend from client directory
cd client && npm start
```

### Testing
```bash
# Run frontend tests
cd client && npm test
```

### Build
```bash
# Build React frontend for production
cd client && npm run build
```

## Architecture Overview

### System Design
This is a **monorepo** containing a React frontend (`client/`) and Express.js backend (`server/`) for managing medical records using fingerprint biometric authentication.

**Core Flow:**
1. User uploads fingerprint image → Frontend validates → Sent to backend
2. Backend generates SHA-256 hash from image buffer
3. Hash is compared against existing patient records in MongoDB
4. Match found: Return patient details | No match: Allow registration

### Backend Architecture (`server/`)

**Authentication Pattern:**
- JWT-based authentication with bcrypt password hashing
- All patient routes protected by `middleware/auth.js` which validates JWT tokens
- Token stored in `localStorage` on frontend, sent as `Bearer` token in headers

**Fingerprint Matching Logic:**
- Located in `controllers/patientController.js`
- Uses Node.js `crypto` module to generate SHA-256 hash from image buffer
- **Important:** Matching is done via hash comparison, not image analysis
- Hash is stored in `Patient.fingerprint.hash` field alongside image URL

**Data Models:**
- `User`: Authentication (email, password, role: admin/doctor/staff)
- `Patient`: Medical records with embedded fingerprint data (hash + imageUrl)
  - Contains nested objects: `address`, `emergencyContact`, `medicalHistory`
  - References `User` via `registeredBy` field

**File Upload:**
- Uses Multer middleware for multipart/form-data
- Stores fingerprint images in `public/uploads/`
- Server serves static files from `/uploads` route

**Database:**
- MongoDB with Mongoose ODM
- Connection configured in `config/database.js`
- All patient queries populate `registeredBy` field with user details

### Frontend Architecture (`client/src/`)

**Routing & Protection:**
- Uses React Router v6
- `App.js` contains `ProtectedRoute` component that checks for JWT token in `localStorage`
- Unauthenticated users redirected to `/login`

**Key Pages:**
- `Dashboard.js`: Main fingerprint upload/match/register interface
- `Patients.js`: List all patients
- `Records.js`: View patient records
- `Login.js` / `Signup.js`: Authentication

**Component Structure:**
- `Navbar.js`: Navigation with logout
- `RegisterModal.js`: Form for new patient registration (accepts fingerprint file as prop)
- `PatientDetailsModal.js`: Display matched patient information

**API Communication:**
- Axios for HTTP requests
- Base URL proxied to `http://localhost:5000` (configured in `client/package.json`)
- Token attached to all protected requests via `Authorization: Bearer ${token}` header

**File Validation (Client-Side):**
- Accepts only: JPEG, PNG, BMP
- Max size: 5MB
- Validation in `Dashboard.js` before upload

## Key Technical Details

### Environment Variables Required
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fingerprint-medical-records
JWT_SECRET=<secure_random_string>
NODE_ENV=development
```

### API Endpoints
All patient endpoints require authentication:
- `POST /api/auth/signup` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/patients/register` - Register patient with fingerprint
- `POST /api/patients/match` - Match fingerprint to find patient
- `GET /api/patients` - List all patients
- `GET /api/patients/:id` - Get single patient
- `PUT /api/patients/:id` - Update patient

### MongoDB Requirements
- Must be running locally or use MongoDB Atlas
- Database name: `fingerprint-medical-records`
- Collections: `users`, `patients`

### Starting MongoDB (macOS)
```bash
brew services start mongodb-community
```

## Development Notes

### Adding New Patient Fields
1. Update `server/models/Patient.js` schema
2. Update `client/src/components/RegisterModal.js` form
3. Ensure `patientController.js` handles the new field in JSON.parse() calls

### Modifying Authentication
- JWT secret configured in `.env`
- Token generation in `server/controllers/authController.js`
- Token validation in `server/middleware/auth.js`
- Frontend stores token in `localStorage` and clears on logout

### File Upload Path
- Physical storage: `public/uploads/`
- Served at: `http://localhost:5000/uploads/<filename>`
- Database stores relative path: `req.file.path`

### Common Issues
- **Port in use:** Change `PORT` in `.env`
- **MongoDB connection failed:** Verify MongoDB is running and `MONGODB_URI` is correct
- **401 Unauthorized:** Token expired or missing - user needs to re-login
- **File upload fails:** Check `public/uploads/` directory exists and has write permissions
