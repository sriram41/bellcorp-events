const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// @route   GET /api/users/dashboard
router.get('/dashboard', protect, async (req, res, next) => {
  try {
    const Registration = require('../models/Registration');
    const Event = require('../models/Event');

    const now = new Date();

    const registrations = await Registration.find({
      user: req.user._id,
      status: 'confirmed'
    }).populate('event', 'title date location organizer category image').lean();

    const upcoming = registrations.filter(r => r.event && new Date(r.event.date) >= now);
    const past = registrations.filter(r => r.event && new Date(r.event.date) < now);

    // Next event
    const nextEvent = upcoming.sort((a, b) => new Date(a.event.date) - new Date(b.event.date))[0];

    res.json({
      user: req.user,
      stats: {
        totalRegistrations: registrations.length,
        upcomingEvents: upcoming.length,
        pastEvents: past.length
      },
      upcomingEvents: upcoming.slice(0, 5),
      pastEvents: past.slice(0, 5),
      nextEvent: nextEvent || null
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
