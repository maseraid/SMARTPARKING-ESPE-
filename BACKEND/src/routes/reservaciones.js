const express    = require('express');
const { v4: uuidv4 } = require('uuid');
const supabase   = require('../supabaseClient');
const autenticar = require('../middleware/autenticar');

const router = express.Router();

// Valida que la reserva caiga dentro del horario y días configurados
async function validarHorario(fecha, horaInicio, horaFin) {
  const { data: cfg } = await supabase
    .from('config_reservas').select('*').eq('id', 1).single();
  if (!cfg) return 'No se pudo leer la configuración de reservas';

  const diaSemana = new Date(fecha + 'T00:00:00').getDay(); // 0=Dom, 6=Sáb
  if (!cfg.dias.includes(diaSemana))
    return 'El día seleccionado no está habilitado para reservas';

  const [hIni] = horaInicio.split(':').map(Number);
  const [hFin] = horaFin.split(':').map(Number);
  if (hIni < cfg.hora_apertura || hFin > cfg.hora_cierre)
    return `Las reservas son de ${cfg.hora_apertura}:00 a ${cfg.hora_cierre}:00`;

  return null; // sin error
}

// GET /reservaciones?usuarioId=xxx
router.get('/', autenticar, async (req, res) => {
  const { usuarioId } = req.query;

  // Un usuario normal solo puede ver sus propias reservas
  if (req.usuario.rol !== 'administrador' && req.usuario.id !== usuarioId)
    return res.status(403).json({ error: 'No autorizado' });

  let query = supabase.from('reservaciones').select('*').order('creada_en', { ascending: false });
  if (usuarioId) query = query.eq('usuario_id', usuarioId);

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });

  // Mapear snake_case → camelCase para el frontend
  const resultado = data.map((r) => ({
    id:          r.id,
    usuarioId:   r.usuario_id,
    espacioId:   r.espacio_id,
    fecha:       r.fecha,
    horaInicio:  r.hora_inicio,
    horaFin:     r.hora_fin,
    estado:      r.estado,
    creadaEn:    r.creada_en,
  }));
  res.json(resultado);
});

// POST /reservaciones
router.post('/', autenticar, async (req, res) => {
  const { espacioId, fecha, horaInicio, horaFin } = req.body;
  const usuarioId = req.usuario.id;

  if (!espacioId || !fecha || !horaInicio || !horaFin)
    return res.status(400).json({ error: 'Faltan campos obligatorios' });

  // Validar horario en el servidor (no confiar solo en el cliente)
  const errorHorario = await validarHorario(fecha, horaInicio, horaFin);
  if (errorHorario) return res.status(422).json({ error: errorHorario });

  // Verificar que el espacio está disponible
  const { data: espacio } = await supabase
    .from('espacios').select('estado').eq('id', espacioId).single();
  if (!espacio) return res.status(404).json({ error: 'Espacio no encontrado' });
  if (espacio.estado !== 'disponible')
    return res.status(409).json({ error: 'El espacio ya no está disponible' });

  const nuevaReserva = {
    id:          uuidv4(),
    usuario_id:  usuarioId,
    espacio_id:  espacioId,
    fecha,
    hora_inicio: horaInicio,
    hora_fin:    horaFin,
    estado:      'pendiente',
  };

  // Transacción: insertar reserva + marcar espacio como reservado
  const { error: errReserva } = await supabase.from('reservaciones').insert(nuevaReserva);
  if (errReserva) return res.status(500).json({ error: errReserva.message });

  const { error: errEspacio } = await supabase
    .from('espacios').update({ estado: 'reservado' })
    .eq('id', espacioId).eq('estado', 'disponible');
  if (errEspacio) return res.status(500).json({ error: errEspacio.message });

  res.status(201).json({
    id:         nuevaReserva.id,
    usuarioId,
    espacioId,
    fecha,
    horaInicio,
    horaFin,
    estado:     'pendiente',
    creadaEn:   new Date().toISOString(),
  });
});

// PUT /reservaciones/:id/cancelar
router.put('/:id/cancelar', autenticar, async (req, res) => {
  const { id } = req.params;

  const { data: reserva } = await supabase
    .from('reservaciones').select('*').eq('id', id).single();
  if (!reserva) return res.status(404).json({ error: 'Reserva no encontrada' });

  // Solo el dueño o admin puede cancelar
  if (req.usuario.rol !== 'administrador' && reserva.usuario_id !== req.usuario.id)
    return res.status(403).json({ error: 'No autorizado' });

  if (reserva.estado === 'cancelado')
    return res.status(409).json({ error: 'La reserva ya está cancelada' });

  // Cancelar reserva + liberar espacio
  const { error: errReserva } = await supabase
    .from('reservaciones').update({ estado: 'cancelado' }).eq('id', id);
  if (errReserva) return res.status(500).json({ error: errReserva.message });

  await supabase
    .from('espacios').update({ estado: 'disponible' })
    .eq('id', reserva.espacio_id).eq('estado', 'reservado');

  res.json({ mensaje: 'Reserva cancelada correctamente' });
});

module.exports = router;
