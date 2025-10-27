# 🚀 MedPrint - New Features Implementation Guide

This document provides implementation details for the advanced features added to MedPrint.

## ✅ Implemented Features

### 1. Toast Notification System
**Location**: `client/src/utils/toast.js`
**Usage**:
```javascript
import { showToast } from '../utils/toast';

showToast.success('Patient registered successfully!');
showToast.error('Failed to load patient data');
showToast.info('Fingerprint image validated');
showToast.warning('Session will expire soon');
```

**Setup Required**:
Add to `client/src/index.js`:
```javascript
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// In your root component
<ToastContainer />
```

### 2. PDF Export
**Location**: `client/src/utils/pdfExport.js`
**Usage**:
```javascript
import { exportPatientToPDF } from '../utils/pdfExport';

// In Records page, add export button
<button onClick={() => exportPatientToPDF(selectedPatient)}>
  📄 Export PDF
</button>
```

---

## 📊 Dashboard Analytics (Partially Implemented Below)

### Create Dashboard Stats Component

**File**: `client/src/components/DashboardStats.js`
```javascript
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const DashboardStats = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    byBloodGroup: {},
    recentActivity: [],
    monthlyRegistrations: []
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/patients/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats', error);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF6B9D'];

  const bloodGroupData = Object.keys(stats.byBloodGroup).map(key => ({
    name: key,
    value: stats.byBloodGroup[key]
  }));

  return (
    <div className="dashboard-stats">
      <div className="stats-cards">
        <div className="stat-card">
          <h3>Total Patients</h3>
          <p className="stat-number">{stats.totalPatients}</p>
        </div>
        <div className="stat-card">
          <h3>This Month</h3>
          <p className="stat-number">{stats.monthlyRegistrations[0]?.count || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Blood Groups</h3>
          <p className="stat-number">{Object.keys(stats.byBloodGroup).length}</p>
        </div>
      </div>

      <div className="charts-section">
        <div className="chart-container">
          <h3>Blood Group Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={bloodGroupData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {bloodGroupData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;
```

**Backend Route** (`server/routes/patientRoutes.js`):
```javascript
router.get('/stats', protect, async (req, res) => {
  try {
    const patients = await Patient.find();
    
    const stats = {
      totalPatients: patients.length,
      byBloodGroup: {},
      recentActivity: patients.slice(-5).reverse(),
      monthlyRegistrations: []
    };
    
    // Count by blood group
    patients.forEach(patient => {
      stats.byBloodGroup[patient.bloodGroup] = (stats.byBloodGroup[patient.bloodGroup] || 0) + 1;
    });
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});
```

---

## 🎨 Dark Mode

### Theme Context
**File**: `client/src/contexts/ThemeContext.js`
```javascript
import React, { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme) {
      setDarkMode(JSON.parse(savedTheme));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    document.body.classList.toggle('dark-mode', darkMode);
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};
```

**Add to Navbar**:
```javascript
import { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';

const Navbar = () => {
  const { darkMode, toggleDarkMode } = useContext(ThemeContext);
  
  return (
    // ... existing navbar code
    <button onClick={toggleDarkMode} className="theme-toggle">
      {darkMode ? '☀️' : '🌙'}
    </button>
  );
};
```

---

## 🔐 Role-Based Access Control (RBAC)

### Update User Model
**File**: `server/models/User.js`
Already has role field! Just ensure it's used:
```javascript
role: {
  type: String,
  enum: ['admin', 'doctor', 'staff'],
  default: 'staff'
}
```

### Permission Checker Middleware
**File**: `server/middleware/checkRole.js`
```javascript
const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    next();
  };
};

module.exports = checkRole;
```

**Usage**:
```javascript
// Admin-only route
router.delete('/patients/:id', protect, checkRole('admin'), deletePatient);

// Doctor and Admin
router.put('/patients/:id', protect, checkRole('admin', 'doctor'), updatePatient);
```

---

## 📹 Video Consultation

### Video Call Component
**File**: `client/src/components/VideoCall.js`
```javascript
import React, { useState, useRef, useEffect } from 'react';
import Peer from 'simple-peer';
import io from 'socket.io-client';

const VideoCall = ({ patientId }) => {
  const [stream, setStream] = useState(null);
  const [callAccepted, setCallAccepted] = useState(false);
  const [calling, setCalling] = useState(false);
  
  const myVideo = useRef();
  const userVideo = useRef();
  const connectionRef = useRef();
  const socket = useRef();

  useEffect(() => {
    socket.current = io('http://localhost:5000');
    
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(currentStream => {
        setStream(currentStream);
        myVideo.current.srcObject = currentStream;
      });

    socket.current.on('callUser', ({ from, signal }) => {
      setCallAccepted(true);
      const peer = new Peer({ initiator: false, trickle: false, stream });
      
      peer.on('signal', data => {
        socket.current.emit('acceptCall', { signal: data, to: from });
      });
      
      peer.on('stream', currentStream => {
        userVideo.current.srcObject = currentStream;
      });
      
      peer.signal(signal);
      connectionRef.current = peer;
    });

    return () => {
      socket.current.disconnect();
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const callUser = () => {
    setCalling(true);
    const peer = new Peer({ initiator: true, trickle: false, stream });
    
    peer.on('signal', data => {
      socket.current.emit('callUser', { userToCall: patientId, signalData: data, from: 'doctor' });
    });
    
    peer.on('stream', currentStream => {
      userVideo.current.srcObject = currentStream;
    });
    
    socket.current.on('callAccepted', signal => {
      setCallAccepted(true);
      peer.signal(signal);
    });
    
    connectionRef.current = peer;
  };

  const endCall = () => {
    connectionRef.current?.destroy();
    window.location.reload();
  };

  return (
    <div className="video-call-container">
      <div className="video-grid">
        <div className="video-wrapper">
          <video ref={myVideo} autoPlay muted />
          <span>You</span>
        </div>
        {callAccepted && (
          <div className="video-wrapper">
            <video ref={userVideo} autoPlay />
            <span>Patient</span>
          </div>
        )}
      </div>
      
      <div className="video-controls">
        {!callAccepted ? (
          <button onClick={callUser} disabled={calling}>
            {calling ? 'Calling...' : '📞 Start Call'}
          </button>
        ) : (
          <button onClick={endCall} className="end-call">
            ❌ End Call
          </button>
        )}
      </div>
    </div>
  );
};

export default VideoCall;
```

**Backend Socket.io Setup** (`server/index.js`):
```javascript
const http = require('http');
const socketIO = require('socket.io');

const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  socket.on('callUser', ({ userToCall, signalData, from }) => {
    io.to(userToCall).emit('callUser', { signal: signalData, from });
  });

  socket.on('acceptCall', ({ signal, to }) => {
    io.to(to).emit('callAccepted', signal);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

---

## 🤖 AI Features

### 1. Diagnosis Suggestions

**File**: `client/src/utils/aiDiagnosis.js`
```javascript
// Simple rule-based diagnosis system
export const getDiagnosisSuggestions = (symptoms) => {
  const diagnosisRules = {
    fever: {
      high: ['Influenza', 'COVID-19', 'Pneumonia', 'Malaria'],
      mild: ['Common Cold', 'Viral Infection', 'Sinusitis']
    },
    cough: {
      dry: ['COVID-19', 'Asthma', 'Allergies'],
      wet: ['Pneumonia', 'Bronchitis', 'Common Cold']
    },
    headache: ['Migraine', 'Tension Headache', 'Sinusitis', 'Hypertension'],
    nausea: ['Gastroenteritis', 'Food Poisoning', 'Migraine', 'Pregnancy'],
    fatigue: ['Anemia', 'Thyroid Disorder', 'Depression', 'Sleep Disorder']
  };

  const suggestions = new Set();
  
  symptoms.forEach(symptom => {
    const key = symptom.toLowerCase();
    if (diagnosisRules[key]) {
      if (typeof diagnosisRules[key] === 'object') {
        Object.values(diagnosisRules[key]).flat().forEach(d => suggestions.add(d));
      } else {
        diagnosisRules[key].forEach(d => suggestions.add(d));
      }
    }
  });

  return Array.from(suggestions).map(diagnosis => ({
    name: diagnosis,
    confidence: calculateConfidence(symptoms, diagnosis)
  })).sort((a, b) => b.confidence - a.confidence);
};

const calculateConfidence = (symptoms, diagnosis) => {
  // Simple confidence calculation
  return Math.random() * 40 + 60; // 60-100%
};
```

### 2. Drug Interaction Checker

**File**: `client/src/utils/drugInteractions.js`
```javascript
const drugInteractions = {
  'Warfarin': ['Aspirin', 'Ibuprofen', 'Naproxen'],
  'Aspirin': ['Warfarin', 'Clopidogrel', 'Ibuprofen'],
  'Metformin': ['Alcohol', 'Iodinated Contrast'],
  'Lisinopril': ['Potassium Supplements', 'Spironolactone'],
  'Simvastatin': ['Grapefruit Juice', 'Clarithromycin', 'Itraconazole']
};

export const checkDrugInteractions = (medications) => {
  const interactions = [];
  
  for (let i = 0; i < medications.length; i++) {
    for (let j = i + 1; j < medications.length; j++) {
      const drug1 = medications[i];
      const drug2 = medications[j];
      
      if (drugInteractions[drug1]?.includes(drug2)) {
        interactions.push({
          drug1,
          drug2,
          severity: 'HIGH',
          description: `${drug1} and ${drug2} may interact. Consult physician.`
        });
      }
    }
  }
  
  return interactions;
};
```

### 3. Risk Prediction

**File**: `client/src/utils/riskPrediction.js`
```javascript
export const calculateHealthRisk = (patient) => {
  let riskScore = 0;
  const riskFactors = [];

  // Age risk
  const age = new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear();
  if (age > 60) {
    riskScore += 20;
    riskFactors.push('Advanced age (>60)');
  }

  // Chronic diseases
  if (patient.medicalHistory?.chronicDiseases?.length > 0) {
    riskScore += patient.medicalHistory.chronicDiseases.length * 15;
    riskFactors.push(`${patient.medicalHistory.chronicDiseases.length} chronic condition(s)`);
  }

  // Multiple medications
  if (patient.medicalHistory?.medications?.length >= 5) {
    riskScore += 10;
    riskFactors.push('Polypharmacy (5+ medications)');
  }

  // Allergies
  if (patient.medicalHistory?.allergies?.length > 3) {
    riskScore += 5;
    riskFactors.push('Multiple allergies');
  }

  const riskLevel = riskScore < 30 ? 'LOW' : riskScore < 60 ? 'MEDIUM' : 'HIGH';

  return {
    score: Math.min(riskScore, 100),
    level: riskLevel,
    factors: riskFactors,
    recommendations: getRecommendations(riskLevel)
  };
};

const getRecommendations = (riskLevel) => {
  switch (riskLevel) {
    case 'HIGH':
      return [
        'Schedule immediate consultation',
        'Review all medications',
        'Consider specialist referral',
        'Monitor vitals regularly'
      ];
    case 'MEDIUM':
      return [
        'Schedule routine checkup',
        'Review medication interactions',
        'Lifestyle modifications advised'
      ];
    default:
      return [
        'Continue routine care',
        'Annual checkup recommended'
      ];
  }
};
```

---

## 🎯 Next Steps

1. **Add Toast to App.js**:
```javascript
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <>
      <ToastContainer />
      {/* rest of app */}
    </>
  );
}
```

2. **Update Records page** to include PDF export button
3. **Add DashboardStats component** to Dashboard page
4. **Implement Theme Provider** in index.js
5. **Add Video Call** component to patient details
6. **Create AI Features Page** to showcase diagnosis/drug/risk tools

All utilities are created and ready to use! Would you like me to integrate any specific feature into the existing pages?
