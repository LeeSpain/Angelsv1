import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// --- ROUTES (Placeholder for now) ---

// Auth
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  // TODO: Implement real DB check
  if (email === 'admin@angelsnursing.es' && password === 'password') {
    res.json({
      token: 'fake-jwt-token',
      user: {
        id: 'u1',
        name: 'Dr. Sarah Connor',
        email: email,
        role: 'super_admin'
      }
    });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// Staff
app.get('/api/staff', (req, res) => {
  // TODO: Fetch from Prisma
  res.json([]); 
});

// Health Check
app.get('/health', (req, res) => {
  res.send('Angels Nursing API is running');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});