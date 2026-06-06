import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'legalizes-secret-key-2024';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No autorizado' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido' });
  }
};

// Get profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, nombre, apellido, rut, empresa, tipo_usuario, plan, creditos, created_at')
      .eq('id', req.user.userId)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update profile
router.patch('/profile', authenticate, async (req, res) => {
  try {
    const { nombre, apellido, empresa } = req.body;

    const { data, error } = await supabase
      .from('users')
      .update({ nombre, apellido, empresa, updated_at: new Date().toISOString() })
      .eq('id', req.user.userId)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get usage stats
router.get('/stats', authenticate, async (req, res) => {
  try {
    const { data: conversations } = await supabase
      .from('conversations')
      .select('id')
      .eq('user_id', req.user.userId);

    const { data: documents } = await supabase
      .from('documents')
      .select('id')
      .eq('user_id', req.user.userId);

    const { data: user } = await supabase
      .from('users')
      .select('creditos, plan')
      .eq('id', req.user.userId)
      .single();

    res.json({
      totalConversations: conversations?.length || 0,
      totalDocuments: documents?.length || 0,
      creditsRemaining: user?.creditos || 0,
      plan: user?.plan || 'free'
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
