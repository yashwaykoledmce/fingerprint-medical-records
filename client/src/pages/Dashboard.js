import React, { useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import RegisterModal from '../components/RegisterModal';
import PatientDetailsModal from '../components/PatientDetailsModal';
import { validateFingerprintImage } from '../utils/fingerprintValidator';
import './Dashboard.css';

const Dashboard = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [patientData, setPatientData] = useState(null);
  const [validating, setValidating] = useState(false);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/bmp'];
    if (!validTypes.includes(file.type)) {
      setMessage({ text: 'Please upload only fingerprint images (JPEG, PNG, BMP)', type: 'error' });
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ text: 'File size must be less than 5MB', type: 'error' });
      return;
    }

    setValidating(true);
    setMessage({ text: 'Analyzing image...', type: 'info' });

    try {
      // Validate if image looks like a fingerprint
      const validation = await validateFingerprintImage(file);
      
      if (!validation.isValid) {
        setMessage({ text: validation.message, type: 'error' });
        setValidating(false);
        e.target.value = ''; // Reset file input
        return;
      }

      setSelectedFile(file);
      setMessage({ text: validation.message, type: 'success' });

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      setMessage({ text: 'Failed to validate image. Please try again.', type: 'error' });
      e.target.value = '';
    } finally {
      setValidating(false);
    }
  };

  const handleMatch = async () => {
    if (!selectedFile) {
      setMessage({ text: 'Please upload a fingerprint image first', type: 'error' });
      return;
    }

    setLoading(true);
    setMessage({ text: '', type: '' });

    const formData = new FormData();
    formData.append('fingerprint', selectedFile);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/patients/match', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setPatientData(response.data.patient);
        setShowDetailsModal(true);
        setMessage({ text: 'Patient record found!', type: 'success' });
      }
    } catch (error) {
      setMessage({ 
        text: error.response?.data?.message || 'No matching record found', 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = () => {
    if (!selectedFile) {
      setMessage({ text: 'Please upload a fingerprint image first', type: 'error' });
      return;
    }
    setShowRegisterModal(true);
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreview(null);
    setMessage({ text: '', type: '' });
    document.getElementById('fingerprint-upload').value = '';
  };

  return (
    <div className="dashboard-page">
      <Navbar />
      
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Fingerprint Medical Records System</h1>
          <p>Upload fingerprint to match, save, or register new patient records</p>
        </div>

        <div className="upload-section">
          <div className="upload-card">
            <div className="upload-area">
              {preview ? (
                <div className="preview-container">
                  <img src={preview} alt="Fingerprint Preview" className="fingerprint-preview" />
                  <button onClick={handleClear} className="btn-clear">
                    ✕ Clear
                  </button>
                </div>
              ) : (
                <label htmlFor="fingerprint-upload" className="upload-label">
                  <div className="upload-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 8v8m4-4H8m10 0a8 8 0 11-16 0 8 8 0 0116 0z"/>
                    </svg>
                  </div>
                  <p className="upload-text">Click to upload fingerprint</p>
                  <p className="upload-subtext">Supports: JPEG, PNG, BMP (Max 5MB)</p>
                  <input
                    type="file"
                    id="fingerprint-upload"
                    accept="image/jpeg,image/jpg,image/png,image/bmp"
                    onChange={handleFileSelect}
                    className="upload-input"
                  />
                </label>
              )}
            </div>

            {message.text && (
              <div className={`message ${message.type}`}>
                {message.text}
              </div>
            )}

            <div className="action-buttons">
              <button 
                onClick={handleMatch} 
                className="btn-action btn-match"
                disabled={loading || !selectedFile || validating}
              >
                {loading ? 'Matching...' : 'Match'}
              </button>
              
              <button 
                onClick={handleRegister}
                className="btn-action btn-register"
                disabled={!selectedFile || validating}
              >
                Register
              </button>
            </div>
          </div>

          <div className="info-cards">
            <div className="info-card">
              <div className="info-icon match-icon">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                </svg>
              </div>
              <h3>Match</h3>
              <p>Search for existing patient records using fingerprint biometrics</p>
            </div>

            <div className="info-card">
              <div className="info-icon register-icon">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
              </div>
              <h3>Register</h3>
              <p>Add new patient with comprehensive medical details and fingerprint</p>
            </div>
          </div>
        </div>
      </div>

      {showRegisterModal && (
        <RegisterModal 
          fingerprintFile={selectedFile}
          onClose={() => setShowRegisterModal(false)}
          onSuccess={() => {
            setShowRegisterModal(false);
            handleClear();
            setMessage({ text: 'Patient registered successfully!', type: 'success' });
          }}
        />
      )}

      {showDetailsModal && patientData && (
        <PatientDetailsModal
          patient={patientData}
          onClose={() => setShowDetailsModal(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;
