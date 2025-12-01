const Ticket = require('../models/Ticket');
const PDFDocument = require('pdfkit-table');
const ExcelJS = require('exceljs');

// Helper para obtener datos
const getStats = async (eventoId) => {
    const totalVendidos = await Ticket.countDocuments({ eventoId });
    const totalAsistentes = await Ticket.countDocuments({ eventoId, estado: 'USADO' });
    const totalCancelados = await Ticket.countDocuments({ eventoId, estado: 'CANCELADO' });
    
    // Obtenemos el nombre del evento de cualquier ticket (todos tienen el snapshot)
    const unTicket = await Ticket.findOne({ eventoId }).select('nombreEvento');
    const nombreEvento = unTicket ? unTicket.nombreEvento : 'Evento Desconocido';

    return { totalVendidos, totalAsistentes, totalCancelados, nombreEvento };
};

// 1. Generar PDF
exports.generatePDF = async (req, res) => {
    try {
        const { eventoId } = req.params;
        const stats = await getStats(eventoId);

        // Crear documento PDF
        const doc = new PDFDocument({ margin: 30, size: 'A4' });

        // Headers para descarga
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=reporte_${eventoId}.pdf`);

        doc.pipe(res); // Enviar directo al navegador

        // Título
        doc.fontSize(20).text(`Reporte de Evento: ${stats.nombreEvento}`, { align: 'center' });
        doc.moveDown();
        doc.fontSize(12).text(`Fecha de reporte: ${new Date().toLocaleString()}`, { align: 'center' });
        doc.moveDown(2);

        // Tabla
        const table = {
            title: "Resumen de Asistencia",
            headers: ["Métrica", "Cantidad", "Porcentaje"],
            rows: [
                ["Boletos Vendidos", stats.totalVendidos, "100%"],
                ["Asistencia (Check-in)", stats.totalAsistentes, `${((stats.totalAsistentes/stats.totalVendidos)*100).toFixed(1)}%`],
                ["Cancelados", stats.totalCancelados, `${((stats.totalCancelados/stats.totalVendidos)*100).toFixed(1)}%`],
                ["Ausentes (No han llegado)", stats.totalVendidos - stats.totalAsistentes - stats.totalCancelados, "-"]
            ],
        };

        await doc.table(table, { width: 500 });
        doc.end();

    } catch (error) {
        console.error(error);
        res.status(500).send('Error generando PDF');
    }
};

// 2. Generar Excel
exports.generateExcel = async (req, res) => {
    try {
        const { eventoId } = req.params;
        const stats = await getStats(eventoId);
        
        // Obtener lista detallada de boletos para el excel
        const tickets = await Ticket.find({ eventoId });

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Resumen');

        // Hoja 1: Resumen
        worksheet.columns = [
            { header: 'Concepto', key: 'concepto', width: 30 },
            { header: 'Valor', key: 'valor', width: 15 },
        ];
        worksheet.addRow({ concepto: 'Evento', valor: stats.nombreEvento });
        worksheet.addRow({ concepto: 'Total Vendidos', valor: stats.totalVendidos });
        worksheet.addRow({ concepto: 'Total Asistencia', valor: stats.totalAsistentes });

        // Hoja 2: Detalle (Lista de asistentes)
        const sheetDetalle = workbook.addWorksheet('Detalle Boletos');
        sheetDetalle.columns = [
            { header: 'ID Boleto', key: 'id', width: 25 },
            { header: 'Zona', key: 'zona', width: 15 },
            { header: 'Precio', key: 'precio', width: 10 },
            { header: 'Estado', key: 'estado', width: 15 },
            { header: 'Usuario ID', key: 'user', width: 25 }
        ];

        tickets.forEach(t => {
            sheetDetalle.addRow({
                id: t._id.toString(),
                zona: t.zona,
                precio: t.precio,
                estado: t.estado,
                user: t.usuarioId
            });
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=reporte_${eventoId}.xlsx`);

        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {
        console.error(error);
        res.status(500).send('Error generando Excel');
    }
};