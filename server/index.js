import express from 'express';
import dotenv from 'dotenv';
import connectDb from './config/connectDb.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import authRouter from './routes/auth.routes.js';
import userRouter from './routes/user.routes.js';
import interviewRouter from './routes/interview.routes.js';
import paymentRouter from './routes/payment.routes.js';
dotenv.config();
const app = express();

// CORS configuration
const frontendUrls = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);

const allowedOrigins = [
  ...frontendUrls,
  'https://ai-interview-agent-five.vercel.app',
  'http://localhost:5173',
  'http://localhost:5174',
];

const isAllowedOrigin = (origin) => {
  if (!origin || allowedOrigins.includes(origin)) {
    return true;
  }

  try {
    return new URL(origin).hostname.endsWith('.vercel.app');
  } catch {
    return false;
  }
};

// CORS middleware
app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS blocked: origin not allowed'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

// Middleware
app.use(express.json());

// Cookie parser middleware
app.use(cookieParser());

// Health check
app.get('/', (req, res) => {
  res.status(200).send('Server is running');
});

// Payment routes
app.use('/api/payment', paymentRouter);

// Auth routes
app.use('/api/auth', authRouter);

// User routes
app.use('/api/user', userRouter);

// Interview routes
app.use('/api/interview', interviewRouter);

// Port
const PORT = process.env.PORT || 8000;

// Start server
const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('Missing JWT_SECRET in server environment');
  }
  const mongoUrl = process.env.MONGODB_URL || process.env.MONGODB_URI;
  if (!mongoUrl) {
    throw new Error('Missing MONGODB_URL or MONGODB_URI in server environment');
  }
  await connectDb(mongoUrl);
  app.listen(PORT, () => {
    console.log(`server running on port ${PORT} !!`);
  });
};

startServer();
