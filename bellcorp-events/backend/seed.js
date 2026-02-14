const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Event = require('./models/Event');

const events = [
  {
    title: 'React Summit 2025',
    organizer: 'React Community India',
    location: 'Hyderabad International Convention Centre, Hyderabad',
    date: new Date('2025-03-15T09:00:00'),
    endDate: new Date('2025-03-15T18:00:00'),
    description: 'The premier React conference in India, bringing together developers from across the country to explore the latest in React ecosystem, performance optimization, server components, and more. Join us for two days of talks, workshops, and networking.',
    capacity: 500,
    registeredCount: 342,
    category: 'Technology',
    tags: ['React', 'JavaScript', 'Frontend', 'Web Development'],
    price: 999,
    isFeatured: true,
    status: 'upcoming'
  },
  {
    title: 'Startup Founders Summit',
    organizer: 'Bellcorp Studio',
    location: 'T-Hub, IIIT Hyderabad Campus',
    date: new Date('2025-04-05T10:00:00'),
    description: 'Connect with 200+ founders, investors, and mentors. Pitch sessions, panel discussions, and exclusive networking dinner. The definitive event for startup ecosystem in South India.',
    capacity: 200,
    registeredCount: 187,
    category: 'Business',
    tags: ['Startup', 'Entrepreneurship', 'Funding', 'Networking'],
    price: 2499,
    isFeatured: true,
    status: 'upcoming'
  },
  {
    title: 'AI & Machine Learning Workshop',
    organizer: 'DataMinds India',
    location: 'IIT Hyderabad, Sangareddy',
    date: new Date('2025-03-28T09:30:00'),
    description: 'A hands-on 8-hour workshop covering fundamentals of ML, neural networks, and building production-ready AI applications with Python and TensorFlow. Laptops required.',
    capacity: 80,
    registeredCount: 78,
    category: 'Technology',
    tags: ['AI', 'Machine Learning', 'Python', 'Deep Learning'],
    price: 1499,
    isFeatured: true,
    status: 'upcoming'
  },
  {
    title: 'Hyderabad Jazz Festival',
    organizer: 'HydJazz Foundation',
    location: 'Shilparamam, Hi-Tech City',
    date: new Date('2025-04-12T17:00:00'),
    description: 'Three nights of world-class jazz performances featuring artists from 12 countries. Food stalls, craft beer, and open-air music under Hyderabad skies.',
    capacity: 2000,
    registeredCount: 1456,
    category: 'Music',
    tags: ['Jazz', 'Music', 'Festival', 'Live Music'],
    price: 799,
    isFeatured: false,
    status: 'upcoming'
  },
  {
    title: 'Full Stack Development Bootcamp',
    organizer: 'Code Academy HYD',
    location: 'Online (Zoom)',
    date: new Date('2025-05-01T10:00:00'),
    description: 'Intensive 4-week bootcamp covering MERN stack, Docker, CI/CD, cloud deployment, and system design. Limited to 30 participants for quality mentoring.',
    capacity: 30,
    registeredCount: 22,
    category: 'Education',
    tags: ['MERN', 'Node.js', 'React', 'MongoDB', 'Bootcamp'],
    price: 4999,
    isFeatured: true,
    status: 'upcoming'
  },
  {
    title: 'Women in Tech Conference',
    organizer: 'SheBuilds Foundation',
    location: 'HITEC City Convention Center',
    date: new Date('2025-04-22T09:00:00'),
    description: 'Celebrating and empowering women in technology. Keynotes from industry leaders, resume workshops, mentorship matching, and panel discussions on breaking barriers.',
    capacity: 300,
    registeredCount: 241,
    category: 'Technology',
    tags: ['Women in Tech', 'Diversity', 'Career', 'Leadership'],
    price: 0,
    isFeatured: true,
    status: 'upcoming'
  },
  {
    title: 'DevOps & Cloud Native Day',
    organizer: 'CNCF Hyderabad',
    location: 'Microsoft India R&D, Gachibowli',
    date: new Date('2025-05-10T09:00:00'),
    description: 'Kubernetes, Docker, Terraform, GitOps, and observability deep dives. 12 sessions, 3 workshops, and cloud certification giveaways.',
    capacity: 250,
    registeredCount: 189,
    category: 'Technology',
    tags: ['DevOps', 'Kubernetes', 'Docker', 'Cloud', 'AWS'],
    price: 0,
    isFeatured: false,
    status: 'upcoming'
  },
  {
    title: 'Entrepreneurship & Venture Capital Masterclass',
    organizer: 'Nexus Venture Partners',
    location: 'Westin Hotel, Mindspace',
    date: new Date('2025-03-20T10:00:00'),
    description: 'A rare opportunity to learn directly from top VCs and unicorn founders about fundraising, term sheets, product-market fit, and scaling strategies.',
    capacity: 100,
    registeredCount: 99,
    category: 'Business',
    tags: ['VC', 'Fundraising', 'Startup', 'Investment'],
    price: 5999,
    isFeatured: false,
    status: 'upcoming'
  },
  {
    title: 'Yoga & Wellness Retreat',
    organizer: 'Sattvic Living',
    location: 'Anantagiri Hills, Vikarabad',
    date: new Date('2025-04-18T06:00:00'),
    description: 'Weekend retreat at a serene hill resort. Morning yoga, pranayama, meditation sessions, ayurvedic meals, and nature walks. Limited to 40 participants.',
    capacity: 40,
    registeredCount: 33,
    category: 'Health',
    tags: ['Yoga', 'Wellness', 'Meditation', 'Health'],
    price: 6999,
    isFeatured: false,
    status: 'upcoming'
  },
  {
    title: 'Photography Masterclass: Urban Storytelling',
    organizer: 'Lens & Light Studio',
    location: 'Charminar, Old City, Hyderabad',
    date: new Date('2025-04-06T07:00:00'),
    description: 'Walk the streets of Old Hyderabad with professional photographers. Learn composition, lighting, street photography ethics, and post-processing in this full-day workshop.',
    capacity: 20,
    registeredCount: 16,
    category: 'Art',
    tags: ['Photography', 'Art', 'Workshop', 'Creative'],
    price: 2999,
    isFeatured: false,
    status: 'upcoming'
  },
  {
    title: 'Product Management Summit',
    organizer: 'PM Collective India',
    location: 'WeWork Galaxy, Residency Road, Bangalore',
    date: new Date('2025-05-15T09:30:00'),
    description: 'India\'s largest PM event. Talks from PMs at Google, Amazon, Swiggy, and Zepto. Topics: AI in PM, prioritization frameworks, user research, and career growth.',
    capacity: 400,
    registeredCount: 298,
    category: 'Business',
    tags: ['Product Management', 'PM', 'Career', 'Leadership'],
    price: 1999,
    isFeatured: false,
    status: 'upcoming'
  },
  {
    title: 'Cybersecurity & Ethical Hacking Bootcamp',
    organizer: 'SecureNet India',
    location: 'Online (Discord + Zoom)',
    date: new Date('2025-06-01T10:00:00'),
    description: 'Learn penetration testing, vulnerability assessment, and network security from certified ethical hackers. Includes CTF challenges and industry certification prep.',
    capacity: 60,
    registeredCount: 44,
    category: 'Technology',
    tags: ['Cybersecurity', 'Hacking', 'Security', 'CTF'],
    price: 3499,
    isFeatured: false,
    status: 'upcoming'
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Event.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@bellcorp.com',
      password: 'admin123',
      role: 'admin'
    });

    // Create test user
    await User.create({
      name: 'John Doe',
      email: 'user@bellcorp.com',
      password: 'user123',
      role: 'user'
    });

    // Create events
    const createdEvents = await Event.insertMany(
      events.map(e => ({ ...e, createdBy: admin._id }))
    );

    console.log(`✅ Created ${createdEvents.length} events`);
    console.log('✅ Admin: admin@bellcorp.com / admin123');
    console.log('✅ User: user@bellcorp.com / user123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
