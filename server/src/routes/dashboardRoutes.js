const express = require('express');
const validate = require('../middleware/validate');
const dashboardController = require('../controllers/dashboardController');
const { dashboardQuerySchema } = require('../validators/incidentValidator');

const router = express.Router();

router.get('/summary', validate(dashboardQuerySchema, 'query'), dashboardController.summary);

module.exports = router;
