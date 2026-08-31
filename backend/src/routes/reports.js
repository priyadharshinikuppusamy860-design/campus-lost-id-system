const express = require('express');
const router = express.Router();
const multer = require('multer');
const { db } = require('../config/firebase');
const { uploadPhoto } = require('../services/storageService');
const { extractTextFromImage } = require('../services/visionService');
const { processFoundReportMatching } = require('../services/matchingService');

const upload = multer({ storage: multer.memoryStorage() });

/**
 * POST /api/reports/lost
 * Submit a lost ID report (Protected/Student)
 */
router.post('/lost', upload.single('photo'), async (req, res) => {
  try {
    const { userId, name, rollNumber, description, dateLost, location, email } = req.body;

    if (!name || !rollNumber) {
      return res.status(400).json({ error: 'Name and Roll Number are required' });
    }

    let photoUrl = '';
    if (req.file) {
      photoUrl = await uploadPhoto(req.file);
    }

    const lostData = {
      userId: userId || 'student_demo_id',
      name,
      rollNumber: rollNumber.toUpperCase(),
      description: description || '',
      photoUrl: photoUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop',
      dateLost: dateLost || new Date().toISOString().split('T')[0],
      location: location || 'Campus',
      email: email || 'student@campus.edu',
      status: 'open',
      createdAt: new Date().toISOString()
    };

    const docRef = await db.collection('lostReports').add(lostData);
    res.status(201).json({ id: docRef.id, message: 'Lost ID report submitted successfully', report: lostData });
  } catch (err) {
    console.error('Error creating lost report:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/reports/found
 * Submit a found ID report (Public/Anyone - no login required)
 * Triggers OCR text extraction and fuzzy matching automatically
 */
router.post('/found', upload.single('photo'), async (req, res) => {
  try {
    const { reporterName, reporterContact, dateFound, locationFound } = req.body;

    let photoUrl = '';
    let ocrResult = { fullText: '', extractedRollNumber: '', extractedName: '' };

    if (req.file) {
      photoUrl = await uploadPhoto(req.file);
      // Run GCP Vision OCR extraction on the uploaded image buffer
      ocrResult = await extractTextFromImage(req.file.buffer || req.file.originalname);
    } else {
      photoUrl = 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop';
      ocrResult = await extractTextFromImage(reporterName || 'alex');
    }

    const foundData = {
      reporterName: reporterName || 'Anonymous Samaritan',
      reporterContact: reporterContact || 'contact@campus.edu',
      photoUrl,
      dateFound: dateFound || new Date().toISOString().split('T')[0],
      locationFound: locationFound || 'Campus Grounds',
      extractedName: ocrResult.extractedName,
      extractedRollNumber: ocrResult.extractedRollNumber,
      extractedText: ocrResult.fullText,
      status: 'open',
      createdAt: new Date().toISOString()
    };

    const docRef = await db.collection('foundReports').add(foundData);
    const foundReportId = docRef.id;

    // Trigger OCR Fuzzy Matching against open LostReports asynchronously
    const matchesCreated = await processFoundReportMatching(foundReportId, foundData);

    res.status(201).json({
      id: foundReportId,
      message: 'Found ID report submitted successfully and scanned with GCP Vision OCR.',
      ocr: ocrResult,
      matchesFound: matchesCreated.length,
      matches: matchesCreated,
      report: foundData
    });
  } catch (err) {
    console.error('Error creating found report:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/reports/lost
 * List all lost reports
 */
router.get('/lost', async (req, res) => {
  try {
    const snapshot = await db.collection('lostReports').get();
    const reports = [];
    snapshot.forEach(doc => {
      reports.push({ id: doc.id, ...doc.data() });
    });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/reports/found
 * List all found reports
 */
router.get('/found', async (req, res) => {
  try {
    const snapshot = await db.collection('foundReports').get();
    const reports = [];
    snapshot.forEach(doc => {
      reports.push({ id: doc.id, ...doc.data() });
    });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/reports/my-lost?userId=xyz
 * List lost reports for current student
 */
router.get('/my-lost', async (req, res) => {
  try {
    const userId = req.query.userId || 'student_demo_id';
    const snapshot = await db.collection('lostReports').where('userId', '==', userId).get();
    const reports = [];
    snapshot.forEach(doc => {
      reports.push({ id: doc.id, ...doc.data() });
    });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
