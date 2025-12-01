const express = require('express');
const router = express.Router();
const controller = require('../controllers/reportController');

router.get('/:eventoId/pdf', controller.generatePDF);
router.get('/:eventoId/excel', controller.generateExcel);

module.exports = router;