import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { prisma } from './lib/prisma';
import { authenticate, requireAdmin, AuthRequest } from './middleware/auth';
import { requireFeature } from './middleware/feature';
import recipesRouter from './routes/recipes';
import foodsRouter from './routes/foods';
import profileRouter from './routes/profile';
import uploadRouter from './routes/upload';
import aiChatRouter from './routes/ai-chat';
import adminUsersRouter from './routes/admin-users';
import adminFeaturesRouter from './routes/admin-features';
import supportRouter from './routes/support';
import adminSupportRouter from './routes/admin-support';
import consultationsRouter from './routes/consultations';
import adminConsultationsRouter from './routes/admin-consultations';
import notificationsRouter from './routes/notifications';


const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/recipes', recipesRouter);
app.use('/foods', foodsRouter);
app.use('/profile', profileRouter);
app.use('/upload', uploadRouter);
app.use('/ai', authenticate, aiChatRouter);
app.use('/admin/users', authenticate, requireAdmin, adminUsersRouter);
app.use('/admin/features', authenticate, requireAdmin, adminFeaturesRouter);
app.use('/admin/support', authenticate, requireAdmin, adminSupportRouter);
app.use('/consultations', authenticate, consultationsRouter);
app.use('/notifications', authenticate, notificationsRouter);
app.use(
  '/admin/consultations',
  authenticate,
  requireAdmin,
  adminConsultationsRouter
);
app.use(
  '/support',
  authenticate,
  requireFeature('support_messages'),
  supportRouter
);

app.get('/health', async (req, res) => {
  try {
    const foodCount = await prisma.food.count();
    res.json({
      status: 'ok',
      database: 'connected',
      foods: foodCount,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

app.get('/admin/test', authenticate, requireAdmin, (req: AuthRequest, res) => {
  res.json({
    message: 'Admin access granted!',
    user: req.user,
  });
});

app.listen(PORT, () => {
  console.log(`Server radi na http://localhost:${PORT}`);
});
