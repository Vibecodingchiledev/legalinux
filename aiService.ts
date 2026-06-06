import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';
import { chileanLaws } from '../utils/chileanLaws.js';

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

// Search laws
router.get('/search', authenticate, async (req, res) => {
  try {
    const { q, codigo, categoria } = req.query as any;

    let results = chileanLaws;

    if (q) {
      const searchTerm = q.toLowerCase();
      results = results.filter(law => 
        law.titulo.toLowerCase().includes(searchTerm) ||
        law.contenido.toLowerCase().includes(searchTerm) ||
        law.numero.toLowerCase().includes(searchTerm)
      );
    }

    if (codigo) {
      results = results.filter(law => law.codigo === codigo);
    }

    if (categoria) {
      results = results.filter(law => law.categoria === categoria);
    }

    res.json({
      total: results.length,
      results: results.slice(0, 50)
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get law by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const law = chileanLaws.find(l => l.id === req.params.id);
    if (!law) return res.status(404).json({ error: 'Norma no encontrada' });
    res.json(law);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get codes list - AGREGAR NUEVOS CÓDIGOS AQUÍ
router.get('/codes/list', authenticate, async (_req, res) => {
  const codes = [
    { id: 'CC', nombre: 'Código Civil', año: 1855, vigencia: 'Vigente con reformas', normas: 15 },
    { id: 'CPC', nombre: 'Código de Procedimiento Civil', año: 1902, vigencia: 'Vigente con reformas', normas: 4 },
    { id: 'CPP', nombre: 'Código Procesal Penal', año: 2000, vigencia: 'Vigente', normas: 4 },
    { id: 'CT', nombre: 'Código Tributario', año: 1974, vigencia: 'Vigente con reformas', normas: 3 },
    { id: 'L21719', nombre: 'Ley 21.719 - Protección de Datos', año: 2024, vigencia: 'Vigente', normas: 5 },
    // AGREGAR NUEVOS CÓDIGOS AQUÍ:
    // { id: 'LC', nombre: 'Ley del Consumidor', año: 2004, vigencia: 'Vigente', normas: 0 },
    // { id: 'Ley20285', nombre: 'Ley 20.285 - Transparencia', año: 2008, vigencia: 'Vigente', normas: 0 },
  ];
  res.json(codes);
});

// Get categories - AGREGAR NUEVAS CATEGORÍAS AQUÍ
router.get('/categories/list', authenticate, async (_req, res) => {
  const categories = [
    'Derecho de Familia',
    'Derecho de Obligaciones',
    'Derecho Real',
    'Derecho Laboral',
    'Derecho Penal',
    'Derecho Tributario',
    'Derecho Procesal',
    'Derecho Comercial',
    'Derecho Constitucional',
    'Protección de Datos',
    // AGREGAR NUEVAS CATEGORÍAS AQUÍ:
    // 'Derecho del Consumidor',
    // 'Derecho Ambiental',
    // 'Derecho Administrativo',
  ];
  res.json(categories);
});

export default router;
