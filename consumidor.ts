import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createClient } from '@supabase/supabase-js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'legalizes-secret-key-2024';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, nombre, apellido, rut, empresa, tipoUsuario } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data, error } = await supabase
      .from('users')
      .insert([{
        email,
        password_hash: hashedPassword,
        nombre,
        apellido,
        rut,
        empresa: empresa || null,
        tipo_usuario: tipoUsuario || 'abogado',
        plan: 'free',
        creditos: 100,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;

    const token = jwt.sign(
      { userId: data.id, email: data.email, plan: data.plan },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: data.id,
        email: data.email,
        nombre: data.nombre,
        apellido: data.apellido,
        plan: data.plan,
        creditos: data.creditos
      }
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Error al registrar usuario' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, plan: user.plan },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        nombre: user.nombre,
        apellido: user.apellido,
        plan: user.plan,
        creditos: user.creditos,
        tipoUsuario: user.tipo_usuario
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Verify token
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'No autorizado' });

    const decoded = jwt.verify(token, JWT_SECRET) as any;

    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, nombre, apellido, plan, creditos, tipo_usuario, empresa')
      .eq('id', decoded.userId)
      .single();

    if (error || !user) return res.status(401).json({ error: 'Usuario no encontrado' });

    res.json({ user });
  } catch {
    res.status(401).json({ error: 'Token inválido' });
  }
});

export default router;
