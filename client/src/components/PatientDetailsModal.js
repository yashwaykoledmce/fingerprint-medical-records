import React from 'react';
import './Modal.css';

const PatientDetailsModal = ({ patient, onClose }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container details-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Patient Record Found</h2>
          <button onClick={onClose} className="modal-close">✕</button>
        </div>

        <div className="modal-content">
          <div className="patient-details">
            <div className="details-section">
              <h3>Personal Information</h3>
              <div className="details-grid">
                <div className="detail-item">
                  <span className="detail-label">Name:</span>
                  <span className="detail-value">{patient.firstName} {patient.lastName}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Date of Birth:</span>
                  <span className="detail-value">{formatDate(patient.dateOfBirth)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Gender:</span>
                  <span className="detail-value">{patient.gender}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Blood Group:</span>
                  <span className="detail-value blood-group">{patient.bloodGroup}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Phone:</span>
                  <span className="detail-value">{patient.phoneNumber}</span>
                </div>
                {patient.email && (
                  <div className="detail-item">
                    <span className="detail-label">Email:</span>
                    <span className="detail-value">{patient.email}</span>
                  </div>
                )}
              </div>
            </div>

            {patient.address && (patient.address.street || patient.address.city) && (
              <div className="details-section">
                <h3>Address</h3>
                <div className="detail-value">
                  {patient.address.street && <p>{patient.address.street}</p>}
                  <p>
                    {[patient.address.city, patient.address.state, patient.address.zipCode]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                  {patient.address.country && <p>{patient.address.country}</p>}
                </div>
              </div>
            )}

            {patient.emergencyContact && patient.emergencyContact.name && (
              <div className="details-section">
                <h3>Emergency Contact</h3>
                <div className="details-grid">
                  <div className="detail-item">
                    <span className="detail-label">Name:</span>
                    <span className="detail-value">{patient.emergencyContact.name}</span>
                  </div>
                  {patient.emergencyContact.relationship && (
                    <div className="detail-item">
                      <span className="detail-label">Relationship:</span>
                      <span className="detail-value">{patient.emergencyContact.relationship}</span>
                    </div>
                  )}
                  {patient.emergencyContact.phoneNumber && (
                    <div className="detail-item">
                      <span className="detail-label">Phone:</span>
                      <span className="detail-value">{patient.emergencyContact.phoneNumber}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {patient.medicalHistory && (
              <div className="details-section">
                <h3>Medical History</h3>
                {patient.medicalHistory.allergies && patient.medicalHistory.allergies.length > 0 && (
                  <div className="detail-item">
                    <span className="detail-label">Allergies:</span>
                    <span className="detail-value">
                      {patient.medicalHistory.allergies.join(', ')}
                    </span>
                  </div>
                )}
                {patient.medicalHistory.chronicDiseases && patient.medicalHistory.chronicDiseases.length > 0 && (
                  <div className="detail-item">
                    <span className="detail-label">Chronic Diseases:</span>
                    <span className="detail-value">
                      {patient.medicalHistory.chronicDiseases.join(', ')}
                    </span>
                  </div>
                )}
                {patient.medicalHistory.medications && patient.medicalHistory.medications.length > 0 && (
                  <div className="detail-item">
                    <span className="detail-label">Current Medications:</span>
                    <span className="detail-value">
                      {patient.medicalHistory.medications.join(', ')}
                    </span>
                  </div>
                )}
                {patient.medicalHistory.surgeries && patient.medicalHistory.surgeries.length > 0 && (
                  <div className="detail-item">
                    <span className="detail-label">Past Surgeries:</span>
                    <span className="detail-value">
                      {patient.medicalHistory.surgeries.join(', ')}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="details-section">
              <h3>Registration Info</h3>
              <div className="details-grid">
                <div className="detail-item">
                  <span className="detail-label">Registered Date:</span>
                  <span className="detail-value">{formatDate(patient.createdAt)}</span>
                </div>
                {patient.registeredBy && (
                  <div className="detail-item">
                    <span className="detail-label">Registered By:</span>
                    <span className="detail-value">{patient.registeredBy.name}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="btn-primary">Close</button>
        </div>
      </div>
    </div>
  );
};

export default PatientDetailsModal;
