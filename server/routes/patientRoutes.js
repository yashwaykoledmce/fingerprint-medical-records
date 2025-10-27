const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  registerPatient,
  matchFingerprint,
  updatePatient,
  getAllPatients,
  getPatient,
  deletePatient
} = require('../controllers/patientController');
const { protect } = require('../middleware/auth');

// Configure multer for file uploads (using memory storage for hash generation)
const storage = multer.memoryStorage();

// File filter to accept only images
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|bmp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only fingerprint images (JPEG, PNG, BMP) are allowed'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

// All routes are protected
router.use(protect);

router.post('/register', upload.single('fingerprint'), registerPatient);
router.post('/match', upload.single('fingerprint'), matchFingerprint);
router.get('/', getAllPatients);
router.get('/:id', getPatient);
router.put('/:id', updatePatient);
router.delete('/:id', deletePatient);

module.exports = router;
