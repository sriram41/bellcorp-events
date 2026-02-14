const Registration = require('../models/Registration');
const Event = require('../models/Event');
const mongoose = require('mongoose');

// @desc    Register for an event
// @route   POST /api/registrations/:eventId
exports.registerForEvent = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { eventId } = req.params;
    const userId = req.user._id;

    // Check if event exists
    const event = await Event.findById(eventId).session(session);
    if (!event) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if event is in the future
    if (new Date(event.date) < new Date()) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Cannot register for past events' });
    }

    // Check if already registered
    const existingReg = await Registration.findOne({ user: userId, event: eventId }).session(session);
    if (existingReg) {
      await session.abortTransaction();
      if (existingReg.status === 'cancelled') {
        // Re-activate cancelled registration
        existingReg.status = 'confirmed';
        existingReg.cancelledAt = undefined;
        await existingReg.save({ session });
        await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: 1 } }, { session });
        await session.commitTransaction();
        return res.status(200).json({ message: 'Registration reactivated', registration: existingReg });
      }
      return res.status(409).json({ message: 'Already registered for this event' });
    }

    // Check capacity
    if (event.registeredCount >= event.capacity) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Event is fully booked' });
    }

    // Create registration
    const [registration] = await Registration.create([{
      user: userId,
      event: eventId,
      status: 'confirmed'
    }], { session });

    // Increment registered count
    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: 1 } }, { session });

    await session.commitTransaction();

    const populated = await Registration.findById(registration._id)
      .populate('event', 'title date location organizer category image');

    res.status(201).json({
      message: 'Successfully registered for event',
      registration: populated
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

// @desc    Cancel event registration
// @route   DELETE /api/registrations/:eventId
exports.cancelRegistration = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { eventId } = req.params;
    const userId = req.user._id;

    const registration = await Registration.findOne({
      user: userId,
      event: eventId,
      status: 'confirmed'
    }).session(session);

    if (!registration) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Registration not found' });
    }

    registration.status = 'cancelled';
    registration.cancelledAt = new Date();
    await registration.save({ session });

    await Event.findByIdAndUpdate(eventId, {
      $inc: { registeredCount: -1 }
    }, { session });

    await session.commitTransaction();
    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

// @desc    Get user's registrations
// @route   GET /api/registrations/my/all
exports.getUserRegistrations = async (req, res, next) => {
  try {
    const { status, filter = 'all' } = req.query;
    const userId = req.user._id;

    const query = { user: userId, status: { $ne: 'cancelled' } };
    if (status) query.status = status;

    const registrations = await Registration.find(query)
      .populate('event', 'title date location organizer category image description price capacity registeredCount')
      .sort({ createdAt: -1 })
      .lean();

    const now = new Date();
    const upcoming = registrations.filter(r => r.event && new Date(r.event.date) >= now);
    const past = registrations.filter(r => r.event && new Date(r.event.date) < now);

    res.json({
      registrations,
      upcoming,
      past,
      summary: {
        total: registrations.length,
        upcoming: upcoming.length,
        past: past.length
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check if user is registered for an event
// @route   GET /api/registrations/check/:eventId
exports.checkRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findOne({
      user: req.user._id,
      event: req.params.eventId,
      status: 'confirmed'
    });

    res.json({
      isRegistered: !!registration,
      registration: registration || null
    });
  } catch (error) {
    next(error);
  }
};
