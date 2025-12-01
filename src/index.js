const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(cors());

// Conexión a BD (Solo lectura básicamente)
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Servicio Reportes conectado a MongoDB'))
    .catch(err => console.error(err));

app.use('/api/reports', require('./routes/reportRoutes'));

const PORT = process.env.PORT || 4004;
app.listen(PORT, () => console.log(`Microservicio Reportes corriendo en puerto ${PORT}`));