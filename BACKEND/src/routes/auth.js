const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const supabase = require('../supabaseClient');

const router = express.Router();

// POST /auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email y contraseña requeridos' });

  const { data: usuarios, error } = await supabase
    .from('usuarios')
    .select('id, nombre, email, telefono, rol, password_hash')
    .eq('email', email)
    .limit(1);

  if (error) return res.status(500).json({ error: error.message });
  if (!usuarios || usuarios.length === 0)
    return res.status(401).json({ error: 'Credenciales incorrectas' });

  const usuario = usuarios[0];
  const valido  = await bcrypt.compare(password, usuario.password_hash);
  if (!valido)
    return res.status(401).json({ error: 'Credenciales incorrectas' });

  const token = jwt.sign(
    { id: usuario.id, email: usuario.email, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  // Nunca devolver el hash al cliente
  const { password_hash, ...usuarioPublico } = usuario;
  res.json({ token, usuario: usuarioPublico });
});

module.exports = router;
