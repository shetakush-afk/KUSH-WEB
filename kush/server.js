import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Database file setup
const DB_FILE = path.join(__dirname, 'database.json');

// Initialize database if not exists
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      users: [
        {
          id: 'user_demo_1',
          username: 'alex_dev',
          email: 'alex@example.com',
          password: 'password123',
          plan: 'VIP Masterclass',
          utr: '984512348712',
          status: 'approved',
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          approvedAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: 'user_demo_2',
          username: 'rahul_sharma',
          email: 'rahul@example.com',
          password: 'password123',
          plan: 'Standard Tier',
          utr: '912384759281',
          status: 'pending',
          createdAt: new Date().toISOString(),
          approvedAt: null
        }
      ],
      analytics: {
        visits: 42,
        loginAttempts: 15
      }
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const data = JSON.parse(raw);
    if (!data.analytics) data.analytics = { visits: 0, loginAttempts: 0 };
    if (!data.users) data.users = [];
    return data;
  } catch (err) {
    console.error('Error reading database file:', err);
    return { users: [], analytics: { visits: 0, loginAttempts: 0 } };
  }
}

function saveDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing to database file:', err);
  }
}

// Global In-Memory state synced with disk
let db = loadDB();

// API Endpoints

// 1. Visit counter tracking
app.post('/api/analytics/visit', (req, res) => {
  db.analytics.visits += 1;
  saveDB(db);
  res.json({ visits: db.analytics.visits, loginAttempts: db.analytics.loginAttempts });
});

// 2. User Signup with payment UTR
app.post('/api/auth/signup', (req, res) => {
  const { username, email, password, plan, utr } = req.body;

  if (!username || !email || !password || !utr) {
    return res.status(400).json({ error: 'All fields including UTR number are required.' });
  }

  const existingUser = db.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === username.toLowerCase()
  );

  if (existingUser) {
    return res.status(400).json({ error: 'Username or Email is already registered.' });
  }

  const newUser = {
    id: 'user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    username: username.trim(),
    email: email.trim().toLowerCase(),
    password, // In real production hashed with bcrypt
    plan: plan || 'Standard Tier',
    utr: utr.trim(),
    status: 'pending', // Pending approval by Kush Sheta
    createdAt: new Date().toISOString(),
    approvedAt: null
  };

  db.users.push(newUser);
  saveDB(db);

  res.status(201).json({
    message: 'Registration successful! Payment verification pending.',
    user: {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      plan: newUser.plan,
      utr: newUser.utr,
      status: newUser.status
    }
  });
});

// 3. User Login
app.post('/api/auth/login', (req, res) => {
  // Track login attempt
  db.analytics.loginAttempts += 1;
  saveDB(db);

  const { identifier, password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Identifier and password are required.' });
  }

  const user = db.users.find(
    (u) =>
      (u.email.toLowerCase() === identifier.toLowerCase() || u.username.toLowerCase() === identifier.toLowerCase()) &&
      u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: 'Invalid email/username or password.' });
  }

  res.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      plan: user.plan,
      utr: user.utr,
      status: user.status
    }
  });
});

// 4. Dedicated Admin Login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;

  // Strict credentials requirement:
  // Username: kushsheta
  // Password: SHETAKUSH@@2009
  if (username === 'kushsheta' && password === 'SHETAKUSH@@2009') {
    return res.json({
      success: true,
      token: 'admin_session_kushsheta_token_' + Date.now(),
      admin: {
        username: 'kushsheta',
        role: 'Super Admin'
      }
    });
  } else {
    // Exact requirement: "If any unauthorized user tries to access or log in here, immediately block them with an 'Invalid user or pass' error message."
    return res.status(401).json({
      success: false,
      message: 'Invalid user or pass'
    });
  }
});

// 5. Admin Analytics Stats
app.get('/api/admin/stats', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.includes('admin_session_kushsheta_token_')) {
    return res.status(403).json({ error: 'Unauthorized access.' });
  }

  const totalUsers = db.users.length;
  const pendingApprovals = db.users.filter((u) => u.status === 'pending').length;
  const approvedUsers = db.users.filter((u) => u.status === 'approved').length;

  res.json({
    visits: db.analytics.visits,
    loginAttempts: db.analytics.loginAttempts,
    totalUsers,
    pendingApprovals,
    approvedUsers
  });
});

// 6. Admin Get User List
app.get('/api/admin/users', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.includes('admin_session_kushsheta_token_')) {
    return res.status(403).json({ error: 'Unauthorized access.' });
  }

  // Return users mapped safely
  const usersList = db.users.map((u) => ({
    id: u.id,
    username: u.username,
    email: u.email,
    plan: u.plan,
    utr: u.utr,
    status: u.status,
    createdAt: u.createdAt,
    approvedAt: u.approvedAt
  }));

  res.json({ users: usersList });
});

// 7. Admin Approve User
app.post('/api/admin/approve', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.includes('admin_session_kushsheta_token_')) {
    return res.status(403).json({ error: 'Unauthorized access.' });
  }

  const { userId } = req.body;
  const user = db.users.find((u) => u.id === userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  user.status = 'approved';
  user.approvedAt = new Date().toISOString();
  saveDB(db);

  res.json({
    message: `User ${user.username} approved successfully!`,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      status: user.status,
      approvedAt: user.approvedAt
    }
  });
});

// Serve static frontend in production if built
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🚀 Course Platform Backend running on http://localhost:${PORT}`);
});
