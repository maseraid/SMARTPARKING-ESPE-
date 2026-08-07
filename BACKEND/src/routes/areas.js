const express    = require('express');
const supabase   = require('../supabaseClient');
const autenticar = require('../middleware/autenticar');
const soloAdmin  = require('../middleware/soloAdmin');

const router = express.Router();

// GET /areas  (público: se usa para mostrar el mapa antes del login)
router.get('/', async (req, res) => {
  const { data, error } = await supabase.from('areas').select('*').order('id');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// POST /areas  (solo admin)
router.post('/', autenticar, soloAdmin, async (req, res) => {
  const { id, nombre, descripcion, capacidad, latitud, longitud } = req.body;
  if (!id || !nombre || capacidad == null || latitud == null || longitud == null)
    return res.status(400).json({ error: 'Faltan campos obligatorios' });

  // Insertar el área
  const { error: errorArea } = await supabase.from('areas').insert({
    id, nombre, descripcion: descripcion || '', capacidad, latitud, longitud,
  });
  if (errorArea) return res.status(500).json({ error: errorArea.message });

  // Generar los espacios
  const espacios = Array.from({ length: capacidad }, (_, i) => ({
    id:      `${id}_${i + 1}`,
    numero:  String(i + 1),
    area_id: id,
    estado:  'disponible',
  }));
  if (espacios.length > 0) {
    const { error: errorEsp } = await supabase.from('espacios').insert(espacios);
    if (errorEsp) return res.status(500).json({ error: errorEsp.message });
  }

  const { data } = await supabase.from('areas').select('*').eq('id', id).single();
  res.status(201).json(data);
});

// PUT /areas/:id/capacidad  (solo admin)
router.put('/:id/capacidad', autenticar, soloAdmin, async (req, res) => {
  const { capacidad } = req.body;
  const areaId = req.params.id;
  if (capacidad == null) return res.status(400).json({ error: 'capacidad requerida' });

  // Cantidad actual de espacios
  const { data: espaciosActuales } = await supabase
    .from('espacios').select('id, numero').eq('area_id', areaId).order('numero');

  const actual = espaciosActuales?.length ?? 0;

  if (capacidad > actual) {
    // Agregar espacios
    const nuevos = Array.from({ length: capacidad - actual }, (_, i) => ({
      id:      `${areaId}_${actual + i + 1}`,
      numero:  String(actual + i + 1),
      area_id: areaId,
      estado:  'disponible',
    }));
    await supabase.from('espacios').insert(nuevos);
  } else if (capacidad < actual) {
    // Eliminar espacios del final (los de número más alto)
    const aEliminar = espaciosActuales
      .sort((a, b) => Number(b.numero) - Number(a.numero))
      .slice(0, actual - capacidad)
      .map((e) => e.id);
    await supabase.from('espacios').delete().in('id', aEliminar);
  }

  const { data, error } = await supabase
    .from('areas').update({ capacidad }).eq('id', areaId).select('*').single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// PUT /areas/:id/ubicacion  (solo admin)
router.put('/:id/ubicacion', autenticar, soloAdmin, async (req, res) => {
  const { latitud, longitud } = req.body;
  if (latitud == null || longitud == null)
    return res.status(400).json({ error: 'latitud y longitud requeridas' });

  const { data, error } = await supabase
    .from('areas').update({ latitud, longitud }).eq('id', req.params.id).select('*').single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

module.exports = router;
