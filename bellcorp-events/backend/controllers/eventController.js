const Event = require('../models/Event');

// @desc    Get all events with pagination, search, and filtering
// @route   GET /api/events
exports.getEvents = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      category,
      location,
      dateFrom,
      dateTo,
      status = 'upcoming',
      sort = '-date',
      tags
    } = req.query;

    const query = {};

    // Text search
    if (search && search.trim()) {
      query.$text = { $search: search.trim() };
    }

    // Category filter
    if (category && category !== 'all') {
      query.category = category;
    }

    // Location filter (partial, case-insensitive)
    if (location && location.trim()) {
      query.location = { $regex: location.trim(), $options: 'i' };
    }

    // Date range filter
    if (dateFrom || dateTo) {
      query.date = {};
      if (dateFrom) query.date.$gte = new Date(dateFrom);
      if (dateTo) query.date.$lte = new Date(dateTo);
    } else if (status === 'upcoming') {
      query.date = { $gte: new Date() };
    } else if (status === 'past') {
      query.date = { $lt: new Date() };
    }

    // Tags filter
    if (tags) {
      const tagArray = tags.split(',').map(t => t.trim()).filter(Boolean);
      if (tagArray.length > 0) {
        query.tags = { $in: tagArray };
      }
    }

    // Status filter
    if (status && status !== 'all' && status !== 'upcoming' && status !== 'past') {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let sortObj = {};
    if (search && query.$text) {
      sortObj = { score: { $meta: 'textScore' }, ...parseSortString(sort) };
    } else {
      sortObj = parseSortString(sort);
    }

    const [events, total] = await Promise.all([
      Event.find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Event.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      events,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalEvents: total,
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

function parseSortString(sort) {
  if (!sort) return { date: 1 };
  const sortMap = {
    '-date': { date: -1 },
    'date': { date: 1 },
    '-createdAt': { createdAt: -1 },
    'createdAt': { createdAt: 1 },
    'title': { title: 1 },
    '-title': { title: -1 },
    'price': { price: 1 },
    '-price': { price: -1 }
  };
  return sortMap[sort] || { date: 1 };
}

// @desc    Get single event
// @route   GET /api/events/:id
exports.getEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).lean();
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ event });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured events
// @route   GET /api/events/featured
exports.getFeaturedEvents = async (req, res, next) => {
  try {
    const events = await Event.find({
      isFeatured: true,
      date: { $gte: new Date() }
    }).sort({ date: 1 }).limit(6).lean();
    res.json({ events });
  } catch (error) {
    next(error);
  }
};

// @desc    Create event
// @route   POST /api/events
exports.createEvent = async (req, res, next) => {
  try {
    const event = await Event.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ message: 'Event created successfully', event });
  } catch (error) {
    next(error);
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
exports.updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ message: 'Event updated', event });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ message: 'Event deleted' });
  } catch (error) {
    next(error);
  }
};
