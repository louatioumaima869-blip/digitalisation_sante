const express    = require('express');
const router     = express.Router();
const { authorize : protect }         = require('../middleware/auth.middleware');
const { roleMiddleware }  = require('../middleware/role.middleware');
const {
  getAll, getOne, create, update, remove
} = require('../controllers/Module.Controller');

// GET    /api/modules             → liste filtrable [tous roles]
// GET    /api/modules/:id         → detail [tous roles]
// POST   /api/modules             → creer [admin]
// PUT    /api/modules/:id         → modifier [admin]
// DELETE /api/modules/:id         → supprimer [admin]

router.get('/',         protect, getAll);
router.get('/:id',      protect, getOne);
router.post('/',        protect, roleMiddleware('admin'), create);
router.put('/:id',      protect, roleMiddleware('admin'), update);
router.delete('/:id',   protect, roleMiddleware('admin'), remove);

module.exports = router;
