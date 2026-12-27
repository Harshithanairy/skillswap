const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, 'data.json');

// Load data from file, or create empty structure
const load = () => {
  if (fs.existsSync(DB_PATH)) {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  }
  return { users: [], requests: [], messages: [], conversations: [] };
};

// Save data to file
const save = (data) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
};

// Get current data
const getData = () => load();

// Write updated data
const setData = (data) => save(data);

// Seed demo users if empty
const seedIfEmpty = async () => {
  const data = load();
  if (data.users.length > 0) {
    console.log('✅ Loaded existing data from data.json');
    return;
  }

  console.log('🌱 Seeding demo users...');
  const hash = await bcrypt.hash('password123', 10);

  data.users = [
    {
      id: uuidv4(), name: 'Alex Rivera', email: 'alex@example.com', password: hash,
      avatar: null, bio: 'Full-stack developer with 5 years of experience.',
      location: 'San Francisco, CA',
      skillsOffered: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
      skillsWanted: ['UI/UX Design', 'Figma', 'Motion Design'],
      rating: 4.8, reviewCount: 23, availability: 'Weekends',
      joinedAt: new Date('2024-01-15').toISOString()
    },
    {
      id: uuidv4(), name: 'Priya Sharma', email: 'priya@example.com', password: hash,
      avatar: null, bio: 'UX designer passionate about creating delightful experiences.',
      location: 'New York, NY',
      skillsOffered: ['UI/UX Design', 'Figma', 'User Research', 'Prototyping'],
      skillsWanted: ['Python', 'Data Analysis', 'Machine Learning'],
      rating: 4.9, reviewCount: 41, availability: 'Evenings',
      joinedAt: new Date('2024-02-10').toISOString()
    },
    {
      id: uuidv4(), name: 'Marcus Chen', email: 'marcus@example.com', password: hash,
      avatar: null, bio: 'Data scientist & ML engineer for 7 years.',
      location: 'Seattle, WA',
      skillsOffered: ['Python', 'Machine Learning', 'Data Analysis', 'TensorFlow'],
      skillsWanted: ['JavaScript', 'React', 'Mobile Development'],
      rating: 4.7, reviewCount: 18, availability: 'Flexible',
      joinedAt: new Date('2024-03-05').toISOString()
    },
    {
      id: uuidv4(), name: 'Sofia Torres', email: 'sofia@example.com', password: hash,
      avatar: null, bio: 'Mobile developer specializing in iOS and cross-platform apps.',
      location: 'Austin, TX',
      skillsOffered: ['Swift', 'iOS Development', 'React Native', 'Flutter'],
      skillsWanted: ['Backend Development', 'AWS', 'DevOps'],
      rating: 4.6, reviewCount: 31, availability: 'Mornings',
      joinedAt: new Date('2024-01-28').toISOString()
    },
    {
      id: uuidv4(), name: 'James Okafor', email: 'james@example.com', password: hash,
      avatar: null, bio: 'DevOps engineer and AWS certified cloud architect.',
      location: 'Chicago, IL',
      skillsOffered: ['AWS', 'DevOps', 'Docker', 'Kubernetes', 'CI/CD'],
      skillsWanted: ['Graphic Design', 'Video Editing', 'Photography'],
      rating: 4.9, reviewCount: 56, availability: 'Weekends',
      joinedAt: new Date('2023-12-01').toISOString()
    },
    {
      id: uuidv4(), name: 'Luna Park', email: 'luna@example.com', password: hash,
      avatar: null, bio: 'Motion designer & video editor creating cinematic stories.',
      location: 'Los Angeles, CA',
      skillsOffered: ['Motion Design', 'Video Editing', 'After Effects', 'Premiere Pro'],
      skillsWanted: ['Web Development', '3D Modeling', 'Programming Basics'],
      rating: 5.0, reviewCount: 12, availability: 'Evenings',
      joinedAt: new Date('2024-04-01').toISOString()
    }
  ];

  save(data);
  console.log('✅ Demo users saved to data.json');
};

seedIfEmpty();

module.exports = { getData, setData };