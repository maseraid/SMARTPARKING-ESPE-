const express    = require('express');
const supabase   = require('../supabaseClient');
const autenticar = require('../middleware/autenticar');
const soloAdmin  = require('../middleware/soloAdmin');

const router = express.Router();

// GET /espacios  (público: disponibilidad visible en el mapa antes del login)
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('espacios').select('*').order('area_id').order('numero');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// PUT /espacios/:id/estado  (solo admin — cambio manual de estado)
router.put('/:id/estado', autenticar, soloAdmin, async (req, res) => {
  const { estado } = req.body;
  const estadosValidos = ['disponible', 'ocupado', 'reservado'];
  if (!estadosValidos.includes(estado))
    return res.status(400).json({ error: `estado debe ser uno de: ${estadosValidos.join(', ')}` });

  const { data, error } = await supabase
    .from('espacios').update({ estado }).eq('id', req.params.id).select('*').single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

module.exports = router;
