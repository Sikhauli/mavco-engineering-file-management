const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createTicket,
  getTicket,
  getTicketByNumber,
  getAllTickets,
  deleteTicket,
  updateTicket,
  addComment,
  escalateTicket,
  resolveTicket,
  closeTicket,
  getStatistics,
  bulkUpdateTickets,
  exportTickets
} = require('../controllers/ticketController');

const {
  adminAuthentication,
  userAuthentication
} = require("../Middleware/authVerification");


const validateTicket = [
  body('reporter.fullName').notEmpty().withMessage('Full name is required'),
  body('reporter.department').notEmpty().withMessage('Department is required'),
  body('reporter.email').isEmail().withMessage('Valid email is required'),
  body('reporter.contactNumber').notEmpty().withMessage('Contact number is required'),
  body('issue.description').notEmpty().withMessage('Issue description is required'),
  body('issue.whatHappened').notEmpty().withMessage('What happened is required'),
  body('issue.expectedOutcome').notEmpty().withMessage('Expected outcome is required'),
  body('issue.actualOutcome').notEmpty().withMessage('Actual outcome is required'),
  body('frequency').isIn(['once', 'sometimes', 'everytime']).withMessage('Invalid frequency'),
  body('priority').isIn(['P1', 'P2', 'P3', 'P4']).withMessage('Invalid priority'),
];

router.get('/statistics', adminAuthentication, getStatistics);
router.post('/', adminAuthentication, validateTicket, createTicket);
router.get('/', adminAuthentication, getAllTickets);
router.get('/:id', adminAuthentication, getTicket);
router.get('/number/:ticketNumber', adminAuthentication, getTicketByNumber);
router.put('/:id', adminAuthentication, updateTicket);
router.delete('/:id', adminAuthentication, deleteTicket); 
router.post('/:id/comments', adminAuthentication, addComment);
router.post('/:id/escalate', adminAuthentication, escalateTicket);
router.post('/:id/resolve', adminAuthentication, resolveTicket);
router.post('/:id/close', adminAuthentication, closeTicket);
router.post('/bulk/update', adminAuthentication, bulkUpdateTickets); 
router.get('/export', adminAuthentication, exportTickets); 

module.exports = router;