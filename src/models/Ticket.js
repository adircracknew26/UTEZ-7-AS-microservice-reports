const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
    eventoId: String,
    usuarioId: String,
    nombreEvento: String, // Usaremos este dato que ya guardamos
    zona: String,
    precio: Number,
    estado: String,       // 'VALIDO', 'USADO', 'CANCELADO'
    fechaCompra: Date,
    fechaUso: Date
}, { 
    collection: 'tickets' // <--- IMPORTANTE: Le decimos que lea la colección que ya existe
});

// No exportamos como modelo nuevo, sino como lectura
module.exports = mongoose.model('TicketReporte', ticketSchema);