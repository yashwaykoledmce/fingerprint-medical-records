import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import './Patients.css';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchPatients();
  }, []);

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
      setError('Failed to load patients');
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleViewDetails = (patientId) => {
    navigate(`/records?id=${patientId}`);
  };

  const handleDelete = async (patientId, patientName) => {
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
      } catch (error) {
        console.error('Error deleting patient:', error);
        toast.error('Failed to delete patient');
      }
    }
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

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="patients-page">
          <div className="loading">Loading patients...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="patients-page">
        <div className="patients-header">
          <h1>Patients List</h1>
          <p>Total Patients: {patients.length}</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        {patients.length > 0 && (
          <div className="search-container">
            <input
              type="text"
              placeholder="Search by name or phone number..."
              value={searchQuery}
              onChange={handleSearch}
              className="search-input"
            />
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
          </div>
        )}

        {patients.length === 0 ? (
          <div className="no-patients">
            <p>No patients registered yet.</p>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="no-patients">
            <p>No patients found matching "{searchQuery}"</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="patients-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Registration Date</th>
                  <th>Blood Group</th>
                  <th>Gender</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient._id}>
                    <td className="patient-name">
                      {patient.firstName} {patient.lastName}
                    </td>
                    <td>{formatDate(patient.createdAt)}</td>
                    <td>
                      <span className="blood-group-badge">{patient.bloodGroup}</span>
                    </td>
                    <td>{patient.gender}</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="view-btn"
                          onClick={() => handleViewDetails(patient._id)}
                        >
                          View Details
                        </button>
                        <button 
                          className="delete-btn"
                          onClick={() => handleDelete(patient._id, `${patient.firstName} ${patient.lastName}`)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Patients;
