# Fingerprint Based Medical Records Retrieval System

A modern, secure web application for managing medical records using fingerprint biometric authentication. Built with React.js and Node.js/Express.

## Features

- 🔐 **Secure Authentication**: JWT-based user authentication with bcrypt password hashing
- 👆 **Fingerprint Recognition**: Upload and match fingerprint images for patient identification
- 📋 **Patient Registration**: Comprehensive patient registration with medical history
- 🔍 **Record Matching**: Quick patient record retrieval using fingerprint matching
- 💾 **Data Management**: Store and manage patient records with MongoDB
- 📱 **Responsive Design**: Modern, minimal hospital-themed interface that works on all devices
- 🛡️ **Image Validation**: Client and server-side validation for fingerprint images only

## Tech Stack

### Frontend
- React.js 18
- React Router for navigation
- Axios for API calls
- CSS3 with modern design

### Backend
- Node.js & Express.js
- MongoDB with Mongoose
- JWT for authentication
- Multer for file uploads
- Bcrypt for password hashing

## Prerequisites

Before running this project, make sure you have:

- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas account)
- npm or yarn package manager

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd fingerprint-medical-records
```

### 2. Install dependencies

```bash
# Install root dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### 3. Set up environment variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fingerprint-medical-records
JWT_SECRET=your_secure_jwt_secret_key
NODE_ENV=development
```

### 4. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# For macOS with Homebrew
brew services start mongodb-community

# For Linux
sudo systemctl start mongod

# Or use MongoDB Atlas cloud database
```

### 5. Run the application

```bash
# Run both client and server concurrently
npm run dev

# Or run them separately:
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Project Structure

```
fingerprint-medical-records/
├── client/                  # React frontend
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/      # Reusable components
│       │   ├── Navbar.js
│       │   ├── RegisterModal.js
│       │   └── PatientDetailsModal.js
│       ├── pages/           # Page components
│       │   ├── Login.js
│       │   ├── Signup.js
│       │   ├── Dashboard.js
│       │   ├── Patients.js
│       │   └── Records.js
│       ├── styles/          # CSS files
│       ├── App.js
│       └── index.js
├── server/                  # Node.js backend
│   ├── config/
│   │   └── database.js      # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   └── patientController.js
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── models/
│   │   ├── User.js
│   │   └── Patient.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── patientRoutes.js
│   └── index.js             # Server entry point
├── public/
│   └── uploads/             # Fingerprint images storage
├── .env.example
├── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Patients
- `POST /api/patients/register` - Register new patient with fingerprint (protected)
- `POST /api/patients/match` - Match fingerprint to find patient (protected)
- `GET /api/patients` - Get all patients (protected)
- `GET /api/patients/:id` - Get single patient (protected)
- `PUT /api/patients/:id` - Update patient record (protected)

## Usage

### 1. Sign Up / Login
- Create an account using the signup page
- Login with your credentials

### 2. Upload Fingerprint
- Navigate to the Dashboard
- Click to upload a fingerprint image
- Supported formats: JPEG, PNG, BMP (max 5MB)

### 3. Match Patient Record
- Upload a fingerprint
- Click "Match" to search for existing records
- View patient details in the popup modal

### 4. Register New Patient
- Upload a fingerprint
- Click "Register" to open the registration form
- Fill in comprehensive patient details:
  - Personal information (name, DOB, gender, blood group, etc.)
  - Address
  - Emergency contact
  - Medical history (allergies, diseases, medications, surgeries)
- Submit to save the patient record

## Security Features

- Password hashing using bcrypt
- JWT token-based authentication
- Protected API routes with middleware
- File type validation for uploads
- Fingerprint hash comparison using SHA-256

## Development

### Available Scripts

```bash
# Install all dependencies
npm run install-all

# Run development servers
npm run dev

# Run backend only
npm run server

# Run frontend only
npm run client
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check the MONGODB_URI in .env
- Verify network connectivity for MongoDB Atlas

### Port Already in Use
- Change PORT in .env file
- Kill the process using the port

### File Upload Issues
- Check public/uploads directory exists
- Verify file permissions
- Ensure file size is under 5MB

## Future Enhancements

- Advanced fingerprint matching algorithms
- Patient medical records timeline
- Appointment scheduling
- Export records as PDF
- Multi-language support
- Advanced search and filters
- Role-based access control (admin, doctor, staff)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please open an issue in the repository.

---

Built with ❤️ for modern healthcare management
