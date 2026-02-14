const express = require('express');
const router = express.Router();
const {
  registerForEvent,
  cancelRegistration,
  getUserRegistrations,
  checkRegistration
} = require('../controllers/registrationController');
const { protect } = require('../middleware/auth');

// All registration routes require authentication
router.use(protect);

// @route   POST /api/registrations/:eventId
router.post('/:eventId', registerForEvent);

// @route   DELETE /api/registrations/:eventId
router.delete('/:eventId', cancelRegistration);

// @route   GET /api/registrations/my
router.get('/my/all', getUserRegistrations);

// @route   GET /api/registrations/check/:eventId
router.get('/check/:eventId', checkRegistration);

module.exports = router;
