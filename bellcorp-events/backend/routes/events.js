const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  getFeaturedEvents
} = require('../controllers/eventController');
const { protect, adminOnly } = require('../middleware/auth');

// @route   GET /api/events
router.get('/', getEvents);

// @route   GET /api/events/featured
router.get('/featured', getFeaturedEvents);

// @route   GET /api/events/:id
router.get('/:id', getEvent);

// @route   POST /api/events (admin only)
router.post('/', protect, adminOnly, createEvent);

// @route   PUT /api/events/:id (admin only)
router.put('/:id', protect, adminOnly, updateEvent);

// @route   DELETE /api/events/:id (admin only)
router.delete('/:id', protect, adminOnly, deleteEvent);

module.exports = router;
