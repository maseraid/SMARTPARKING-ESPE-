const express    = require('express');
const supabase   = require('../supabaseClient');
const autenticar = require('../middleware/autenticar');
const soloAdmin  = require('../middleware/soloAdmin');

const router = express.Router();

// GET /config-reservas  (público: el horario se usa en la carga inicial)
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('config_reservas').select('hora_apertura, hora_cierre, dias').eq('id', 1).single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// PUT /config-reservas  (solo admin)
router.put('/', autenticar, soloAdmin, async (req, res) => {
  const { hora_apertura, hora_cierre, dias } = req.body;
  if (hora_apertura == null || hora_cierre == null || !Array.isArray(dias))
    return res.status(400).json({ error: 'hora_apertura, hora_cierre y dias son requeridos' });

  if (hora_apertura >= hora_cierre)
    return res.status(422).json({ error: 'hora_apertura debe ser menor que hora_cierre' });

  const { data, error } = await supabase
    .from('config_reservas')
    .update({ hora_apertura, hora_cierre, dias })
    .eq('id', 1)
    .select('hora_apertura, hora_cierre, dias')
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

module.exports = router;
