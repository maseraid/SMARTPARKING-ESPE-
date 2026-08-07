require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const authRouter         = require('./routes/auth');
const usuariosRouter     = require('./routes/usuarios');
const areasRouter        = require('./routes/areas');
const espaciosRouter     = require('./routes/espacios');
const reservacionesRouter = require('./routes/reservaciones');
const configRouter       = require('./routes/config');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Rutas
app.use('/auth',            authRouter);
app.use('/usuarios',        usuariosRouter);
app.use('/areas',           areasRouter);
app.use('/espacios',        espaciosRouter);
app.use('/reservaciones',   reservacionesRouter);
app.use('/config-reservas', configRouter);

// Ruta raíz para verificar que el servidor está vivo
app.get('/', (req, res) => {
  res.json({ mensaje: 'ESPE Smart Parking API funcionando', version: '1.0.0' });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
