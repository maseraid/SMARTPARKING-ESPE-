const express   = require('express');
const bcrypt    = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const supabase  = require('../supabaseClient');
const autenticar = require('../middleware/autenticar');
const soloAdmin  = require('../middleware/soloAdmin');

const router = express.Router();

// Todas las rutas de usuarios requieren admin
router.use(autenticar, soloAdmin);

// GET /usuarios
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('usuarios')
    .select('id, nombre, email, telefono, rol, creado_en')
    .order('nombre');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// POST /usuarios
router.post('/', async (req, res) => {
  const { nombre, email, telefono, rol, password } = req.body;
  if (!nombre || !email || !password)
    return res.status(400).json({ error: 'nombre, email y password son requeridos' });

  // Verificar email único
  const { data: existente } = await supabase
    .from('usuarios').select('id').eq('email', email).limit(1);
  if (existente && existente.length > 0)
    return res.status(409).json({ error: 'El email ya está registrado' });

  const password_hash = await bcrypt.hash(password, 10);
  const nuevoUsuario = {
    id: uuidv4(),
    nombre,
    email,
    telefono: telefono || null,
    rol: rol || 'usuario',
    password_hash,
  };

  const { data, error } = await supabase.from('usuarios').insert(nuevoUsuario).select(
    'id, nombre, email, telefono, rol, creado_en'
  );
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data[0]);
});

// PUT /usuarios/:id
router.put('/:id', async (req, res) => {
  const cambios = {};
  const { nombre, telefono, rol, password } = req.body;
  if (nombre)    cambios.nombre   = nombre;
  if (telefono)  cambios.telefono = telefono;
  if (rol)       cambios.rol      = rol;
  if (password)  cambios.password_hash = await bcrypt.hash(password, 10);

  const { data, error } = await supabase
    .from('usuarios').update(cambios).eq('id', req.params.id)
    .select('id, nombre, email, telefono, rol, creado_en');
  if (error) return res.status(500).json({ error: error.message });
  if (!data || data.length === 0)
    return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json(data[0]);
});

// DELETE /usuarios/:id
router.delete('/:id', async (req, res) => {
  const { error } = await supabase.from('usuarios').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.status(204).send();
});

module.exports = router;
