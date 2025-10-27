import React, { useState } from 'react';
import axios from 'axios';
import './Modal.css';

const RegisterModal = ({ fingerprintFile, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    phoneNumber: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    emergencyName: '',
    emergencyRelation: '',
    emergencyPhone: '',
    allergies: '',
    chronicDiseases: '',
    medications: '',
    surgeries: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const submitData = new FormData();
    submitData.append('fingerprint', fingerprintFile);
    submitData.append('firstName', formData.firstName);
    submitData.append('lastName', formData.lastName);
    submitData.append('dateOfBirth', formData.dateOfBirth);
    submitData.append('gender', formData.gender);
    submitData.append('bloodGroup', formData.bloodGroup);
    submitData.append('phoneNumber', formData.phoneNumber);
    submitData.append('email', formData.email);

    submitData.append('address', JSON.stringify({
      street: formData.street,
      city: formData.city,
      state: formData.state,
      zipCode: formData.zipCode,
      country: formData.country
    }));

    submitData.append('emergencyContact', JSON.stringify({
      name: formData.emergencyName,
      relationship: formData.emergencyRelation,
      phoneNumber: formData.emergencyPhone
    }));

    submitData.append('medicalHistory', JSON.stringify({
      allergies: formData.allergies.split(',').map(a => a.trim()).filter(Boolean),
      chronicDiseases: formData.chronicDiseases.split(',').map(d => d.trim()).filter(Boolean),
      medications: formData.medications.split(',').map(m => m.trim()).filter(Boolean),
      surgeries: formData.surgeries.split(',').map(s => s.trim()).filter(Boolean)
    }));

    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/patients/register', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register patient');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Register New Patient</h2>
          <button onClick={onClose} className="modal-close">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-section">
            <h3>Personal Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label>First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Date of Birth *</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Gender *</label>
                <select name="gender" value={formData.gender} onChange={handleChange} required>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Blood Group *</label>
                <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} required>
                  <option value="">Select</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Address</h3>
            <div className="form-group">
              <label>Street</label>
              <input type="text" name="street" value={formData.street} onChange={handleChange} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input type="text" name="city" value={formData.city} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>State</label>
                <input type="text" name="state" value={formData.state} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Zip Code</label>
                <input type="text" name="zipCode" value={formData.zipCode} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Country</label>
                <input type="text" name="country" value={formData.country} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Emergency Contact</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Name</label>
                <input type="text" name="emergencyName" value={formData.emergencyName} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Relationship</label>
                <input type="text" name="emergencyRelation" value={formData.emergencyRelation} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input type="tel" name="emergencyPhone" value={formData.emergencyPhone} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Medical History</h3>
            <div className="form-group">
              <label>Allergies (comma-separated)</label>
              <input type="text" name="allergies" value={formData.allergies} onChange={handleChange} placeholder="e.g., Penicillin, Peanuts" />
            </div>
            <div className="form-group">
              <label>Chronic Diseases (comma-separated)</label>
              <input type="text" name="chronicDiseases" value={formData.chronicDiseases} onChange={handleChange} placeholder="e.g., Diabetes, Hypertension" />
            </div>
            <div className="form-group">
              <label>Current Medications (comma-separated)</label>
              <input type="text" name="medications" value={formData.medications} onChange={handleChange} placeholder="e.g., Aspirin, Metformin" />
            </div>
            <div className="form-group">
              <label>Past Surgeries (comma-separated)</label>
              <input type="text" name="surgeries" value={formData.surgeries} onChange={handleChange} placeholder="e.g., Appendectomy" />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Registering...' : 'Register Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterModal;
