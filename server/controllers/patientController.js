const Patient = require('../models/Patient');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Helper function to generate fingerprint hash
const generateFingerprintHash = (imageBuffer) => {
  return crypto.createHash('sha256').update(imageBuffer).digest('hex');
};

// @desc    Register new patient
// @route   POST /api/patients/register
// @access  Private
const registerPatient = async (req, res) => {
  try {
    const { 
      firstName, lastName, dateOfBirth, gender, bloodGroup,
      phoneNumber, email, address, emergencyContact, medicalHistory
    } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Fingerprint image is required' });
    }

    // Generate fingerprint hash
    const fingerprintHash = generateFingerprintHash(req.file.buffer);

    // Check if fingerprint already exists
    const existingPatient = await Patient.findOne({ 'fingerprint.hash': fingerprintHash });
    
    if (existingPatient) {
      return res.status(400).json({ 
        message: 'Patient with this fingerprint already exists',
        patient: existingPatient
      });
    }

    // Save file to disk
    const filename = `fingerprint-${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(req.file.originalname)}`;
    const filepath = path.join('public/uploads', filename);
    fs.writeFileSync(filepath, req.file.buffer);

    const patient = await Patient.create({
      firstName,
      lastName,
      dateOfBirth,
      gender,
      bloodGroup,
      phoneNumber,
      email,
      address: JSON.parse(address || '{}'),
      emergencyContact: JSON.parse(emergencyContact || '{}'),
      medicalHistory: JSON.parse(medicalHistory || '{}'),
      fingerprint: {
        imageUrl: filepath,
        hash: fingerprintHash
      },
      registeredBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Patient registered successfully',
      patient
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Match fingerprint
// @route   POST /api/patients/match
// @access  Private
const matchFingerprint = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Fingerprint image is required' });
    }

    const fingerprintHash = generateFingerprintHash(req.file.buffer);

    const patient = await Patient.findOne({ 'fingerprint.hash': fingerprintHash })
      .populate('registeredBy', 'name email');

    if (!patient) {
      return res.status(404).json({ 
        success: false,
        message: 'No matching patient record found' 
      });
    }

    res.json({
      success: true,
      message: 'Patient record found',
      patient
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Save/Update patient record
// @route   PUT /api/patients/:id
// @access  Private
const updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const updatedPatient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Patient record updated successfully',
      patient: updatedPatient
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all patients
// @route   GET /api/patients
// @access  Private
const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate('registeredBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: patients.length,
      patients
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single patient
// @route   GET /api/patients/:id
// @access  Private
const getPatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('registeredBy', 'name email');

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json({
      success: true,
      patient
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete patient
// @route   DELETE /api/patients/:id
// @access  Private
const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Delete fingerprint image file if exists
    if (patient.fingerprint.imageUrl) {
      const imagePath = path.join(__dirname, '..', patient.fingerprint.imageUrl);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Patient.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Patient deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  registerPatient,
  matchFingerprint,
  updatePatient,
  getAllPatients,
  getPatient,
  deletePatient
};
