const express = require('express');
const validate = require('../middleware/validate');
const deploymentController = require('../controllers/deploymentController');
const { idParamSchema } = require('../validators/common');
const {
  createDeploymentSchema,
  updateDeploymentSchema,
  listDeploymentQuerySchema,
} = require('../validators/deploymentValidator');

const router = express.Router();

router.get('/', validate(listDeploymentQuerySchema, 'query'), deploymentController.list);
router.get('/:id', validate(idParamSchema, 'params'), deploymentController.getById);
router.post('/', validate(createDeploymentSchema), deploymentController.create);
router.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateDeploymentSchema),
  deploymentController.update
);
router.delete('/:id', validate(idParamSchema, 'params'), deploymentController.remove);

module.exports = router;
