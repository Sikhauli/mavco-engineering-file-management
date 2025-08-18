const express = require('express');
const router = express.Router();
const {
  createExam,
  getAllExams,
  getExam,
  updateExam,
  deleteExam,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  getCurrentYearTestsByTrade
} = require('../controllers/examController');

const {
  adminAuthentication,
  userAuthentication
} = require('../Middleware/authVerification');

// Learner user routes
router.get('/student-tests', userAuthentication, getCurrentYearTestsByTrade);

// Admin routes
router.get('/:id', adminAuthentication, getExam);
router.get('/', adminAuthentication, getAllExams);
router.post('/', adminAuthentication, createExam);
router.patch('/:id', adminAuthentication, updateExam);
router.delete('/:id', adminAuthentication, deleteExam);

// Question management routes
router.post('/:examId/questions', adminAuthentication, addQuestion);
router.patch('/questions/:id/:examId', adminAuthentication, updateQuestion);
router.delete('/questions/:id/:examId', adminAuthentication, deleteQuestion);

module.exports = router;