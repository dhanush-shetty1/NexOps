const express = require('express');
const validate = require('../middleware/validate');
const serviceController = require('../controllers/serviceController');
const { idParamSchema } = require('../validators/common');
const {
  createServiceSchema,
  updateServiceSchema,
  listServiceQuerySchema,
} = require('../validators/serviceValidator');

const router = express.Router();

router.get('/', validate(listServiceQuerySchema, 'query'), serviceController.list);
router.get('/:id', validate(idParamSchema, 'params'), serviceController.getById);
router.post('/', validate(createServiceSchema), serviceController.create);
router.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateServiceSchema),
  serviceController.update
);
router.delete('/:id', validate(idParamSchema, 'params'), serviceController.remove);

module.exports = router;
