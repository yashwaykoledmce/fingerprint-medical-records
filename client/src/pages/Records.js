import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import { exportPatientToPDF } from '../utils/pdfExport';
import { showToast } from '../utils/toast';
import { calculateHealthRisk } from '../utils/riskPrediction';
import { checkDrugInteractions } from '../utils/drugInteractions';
import './Records.css';

const Records = () => {
  const [searchParams] = useSearchParams();
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    const patientId = searchParams.get('id');
    if (patientId && patients.length > 0) {
      const patient = patients.find(p => p._id === patientId);
      if (patient) {
        setSelectedPatient(patient);
      }
    }
  }, [searchParams, patients]);

  const fetchPatients = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/patients', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setPatients(response.data.patients);
      setFilteredPatients(response.data.patients);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching patients:', error);
      setError('Failed to load patient records');
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    navigate(`/records?id=${patient._id}`);
  };

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);

    if (query === '') {
      setFilteredPatients(patients);
    } else {
      const filtered = patients.filter(patient => {
        const fullName = `${patient.firstName} ${patient.lastName}`.toLowerCase();
        const phone = patient.phoneNumber.toLowerCase();
        return fullName.includes(query) || phone.includes(query);
      });
      setFilteredPatients(filtered);
    }
  };

  const handleDelete = async (patientId, patientName, e) => {
    e.stopPropagation(); // Prevent selecting the patient when clicking delete
    if (window.confirm(`Are you sure you want to delete ${patientName}? This action cannot be undone.`)) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`/api/patients/${patientId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        toast.success('Patient deleted successfully');
        
        // Remove patient from state
        const updatedPatients = patients.filter(p => p._id !== patientId);
        setPatients(updatedPatients);
        setFilteredPatients(updatedPatients.filter(patient => {
          const fullName = `${patient.firstName} ${patient.lastName}`.toLowerCase();
          const phone = patient.phoneNumber.toLowerCase();
          return fullName.includes(searchQuery.toLowerCase()) || phone.includes(searchQuery.toLowerCase());
        }));
        
        // Clear selected patient if it was deleted
        if (selectedPatient?._id === patientId) {
          setSelectedPatient(null);
          navigate('/records');
        }
      } catch (error) {
        console.error('Error deleting patient:', error);
        toast.error('Failed to delete patient');
      }
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="records-page">
          <div className="loading">Loading records...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="records-page">
        <div className="records-header">
          <h1>Medical Records</h1>
          <p>View detailed patient information and medical history</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="records-content">
          <div className="patients-sidebar">
            <h3>Select Patient</h3>
            {patients.length > 0 && (
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search patients..."
                  value={searchQuery}
                  onChange={handleSearch}
                  className="sidebar-search-input"
                />
                <svg className="sidebar-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
              </div>
            )}
            {patients.length === 0 ? (
              <p className="no-records">No patients registered yet.</p>
            ) : filteredPatients.length === 0 ? (
              <p className="no-records">No patients found</p>
            ) : (
              <div className="patient-list">
                {filteredPatients.map((patient) => (
                  <div
                    key={patient._id}
                    className={`patient-item ${selectedPatient?._id === patient._id ? 'active' : ''}`}
                    onClick={() => handlePatientSelect(patient)}
                  >
                    <div className="patient-item-content">
                      <div className="patient-item-name">
                        {patient.firstName} {patient.lastName}
                      </div>
                      <div className="patient-item-date">
                        {formatDate(patient.createdAt)}
                      </div>
                    </div>
                    <button 
                      className="patient-delete-btn"
                      onClick={(e) => handleDelete(patient._id, `${patient.firstName} ${patient.lastName}`, e)}
                      title="Delete patient"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="patient-details">
            {selectedPatient ? (
              <>
                {/* AI Risk Assessment */}
                {(() => {
                  const riskAssessment = calculateHealthRisk(selectedPatient);
                  const drugInteractions = checkDrugInteractions(selectedPatient.medicalHistory?.medications || []);
                  
                  return (
                    <>
                      {/* Risk Assessment Card */}
                      <div className="ai-section risk-assessment-section">
                        <h2>🤖 AI Health Risk Assessment</h2>
                        <div className={`risk-card risk-${riskAssessment.level.toLowerCase()}`}>
                          <div className="risk-header">
                            <div className="risk-level-badge">
                              {riskAssessment.level} RISK
                            </div>
                            <div className="risk-score">
                              {riskAssessment.score}/100
                            </div>
                          </div>
                          
                          {riskAssessment.factors.length > 0 && (
                            <div className="risk-factors">
                              <h4>Risk Factors:</h4>
                              <ul>
                                {riskAssessment.factors.map((factor, i) => (
                                  <li key={i}>{factor}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {riskAssessment.criticalIssues.length > 0 && (
                            <div className="critical-issues">
                              <h4>⚠️ Critical Issues:</h4>
                              <ul>
                                {riskAssessment.criticalIssues.map((issue, i) => (
                                  <li key={i}>{issue}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <div className="risk-recommendations">
                            <h4>📋 Recommendations:</h4>
                            <ul>
                              {riskAssessment.recommendations.map((rec, i) => (
                                <li key={i}>{rec}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      {/* Drug Interactions Alert */}
                      {drugInteractions.length > 0 && (
                        <div className="ai-section drug-interactions-section">
                          <h2>💊 Drug Interaction Warnings</h2>
                          <div className="interactions-container">
                            {drugInteractions.map((interaction, i) => (
                              <div key={i} className={`interaction-card severity-${interaction.severity.toLowerCase()}`}>
                                <div className="interaction-header">
                                  <span className="severity-badge">{interaction.severity}</span>
                                  <span className="drug-pair">
                                    {interaction.drug1} ⚠️ {interaction.drug2}
                                  </span>
                                </div>
                                <p className="interaction-description">{interaction.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
                <div className="detail-section">
                  <h2>Personal Information</h2>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>Full Name</label>
                      <p>{selectedPatient.firstName} {selectedPatient.lastName}</p>
                    </div>
                    <div className="detail-item">
                      <label>Date of Birth</label>
                      <p>{formatDate(selectedPatient.dateOfBirth)}</p>
                    </div>
                    <div className="detail-item">
                      <label>Gender</label>
                      <p>{selectedPatient.gender}</p>
                    </div>
                    <div className="detail-item">
                      <label>Blood Group</label>
                      <p><span className="blood-badge">{selectedPatient.bloodGroup}</span></p>
                    </div>
                    <div className="detail-item">
                      <label>Phone Number</label>
                      <p>{selectedPatient.phoneNumber}</p>
                    </div>
                    <div className="detail-item">
                      <label>Email</label>
                      <p>{selectedPatient.email || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {selectedPatient.address && (
                  <div className="detail-section">
                    <h2>Address</h2>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <label>Street</label>
                        <p>{selectedPatient.address.street || 'N/A'}</p>
                      </div>
                      <div className="detail-item">
                        <label>City</label>
                        <p>{selectedPatient.address.city || 'N/A'}</p>
                      </div>
                      <div className="detail-item">
                        <label>State</label>
                        <p>{selectedPatient.address.state || 'N/A'}</p>
                      </div>
                      <div className="detail-item">
                        <label>Zip Code</label>
                        <p>{selectedPatient.address.zipCode || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPatient.emergencyContact && (
                  <div className="detail-section">
                    <h2>Emergency Contact</h2>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <label>Name</label>
                        <p>{selectedPatient.emergencyContact.name || 'N/A'}</p>
                      </div>
                      <div className="detail-item">
                        <label>Relationship</label>
                        <p>{selectedPatient.emergencyContact.relationship || 'N/A'}</p>
                      </div>
                      <div className="detail-item">
                        <label>Phone Number</label>
                        <p>{selectedPatient.emergencyContact.phoneNumber || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="detail-section">
                  <h2>Medical History</h2>
                  <div className="medical-history">
                    <div className="history-item">
                      <label>Allergies</label>
                      {selectedPatient.medicalHistory?.allergies?.length > 0 ? (
                        <ul>
                          {selectedPatient.medicalHistory.allergies.map((allergy, index) => (
                            <li key={index}>{allergy}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>None reported</p>
                      )}
                    </div>
                    <div className="history-item">
                      <label>Chronic Diseases</label>
                      {selectedPatient.medicalHistory?.chronicDiseases?.length > 0 ? (
                        <ul>
                          {selectedPatient.medicalHistory.chronicDiseases.map((disease, index) => (
                            <li key={index}>{disease}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>None reported</p>
                      )}
                    </div>
                    <div className="history-item">
                      <label>Current Medications</label>
                      {selectedPatient.medicalHistory?.medications?.length > 0 ? (
                        <ul>
                          {selectedPatient.medicalHistory.medications.map((medication, index) => (
                            <li key={index}>{medication}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>None reported</p>
                      )}
                    </div>
                    <div className="history-item">
                      <label>Past Surgeries</label>
                      {selectedPatient.medicalHistory?.surgeries?.length > 0 ? (
                        <ul>
                          {selectedPatient.medicalHistory.surgeries.map((surgery, index) => (
                            <li key={index}>{surgery}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>None reported</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h2>Registration Details</h2>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>Registered On</label>
                      <p>{formatDate(selectedPatient.createdAt)}</p>
                    </div>
                    <div className="detail-item">
                      <label>Registered By</label>
                      <p>{selectedPatient.registeredBy?.name || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                <div className="export-section">
                  <button 
                    className="export-pdf-btn"
                    onClick={() => {
                      exportPatientToPDF(selectedPatient);
                      showToast.success('PDF exported successfully!');
                    }}
                  >
                    📄 Export as PDF
                  </button>
                  <button 
                    className="delete-patient-btn"
                    onClick={() => handleDelete(selectedPatient._id, `${selectedPatient.firstName} ${selectedPatient.lastName}`, { stopPropagation: () => {} })}
                  >
                    🗑️ Delete Patient
                  </button>
                </div>
              </>
            ) : (
              <div className="no-selection">
                <p>Select a patient from the list to view their medical records</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Records;
