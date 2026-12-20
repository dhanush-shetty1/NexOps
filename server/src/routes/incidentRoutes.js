const express = require('express');
const validate = require('../middleware/validate');
const incidentController = require('../controllers/incidentController');
const { idParamSchema } = require('../validators/common');
const {
  createIncidentSchema,
  updateIncidentSchema,
  addNoteSchema,
  listIncidentQuerySchema,
} = require('../validators/incidentValidator');

const router = express.Router();

router.get('/', validate(listIncidentQuerySchema, 'query'), incidentController.list);
router.get('/:id', validate(idParamSchema, 'params'), incidentController.getById);
router.post('/', validate(createIncidentSchema), incidentController.create);
router.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateIncidentSchema),
  incidentController.update
);
router.post(
  '/:id/notes',
  validate(idParamSchema, 'params'),
  validate(addNoteSchema),
  incidentController.addNote
);
router.delete('/:id', validate(idParamSchema, 'params'), incidentController.remove);

module.exports = router;
