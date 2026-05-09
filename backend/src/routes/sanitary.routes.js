const express    = require('express');
const router     = express.Router();
const { authorize :protect }         = require('../middleware/auth.middleware');
const { roleMiddleware }  = require('../middleware/role.middleware');
const {
  getAll, getOne, getChildren, getICS, create, update, remove, toggleStatut
} = require('../controllers/sanitary.Controller');

// GET    /api/sanitary/ics             → calcul ICS [tous roles]
// GET    /api/sanitary                 → liste filtrable [tous roles]
// GET    /api/sanitary/:id             → detail [tous roles]
// GET    /api/sanitary/:id/children    → enfants [tous roles]
// POST   /api/sanitary                 → creer [admin]
// PUT    /api/sanitary/:id             → modifier [admin]
// PATCH  /api/sanitary/:id/toggle      → basculer statut couvert [admin]
// DELETE /api/sanitary/:id             → supprimer [admin]

router.get('/ics',               protect, getICS);
router.get('/',                  protect, getAll);
router.get('/:id',               protect, getOne);
router.get('/:id/children',      protect, getChildren);
router.post('/',                 protect, roleMiddleware('admin'), create);
router.put('/:id',               protect, roleMiddleware('admin'), update);
router.patch('/:id/toggle',      protect, roleMiddleware('admin'), toggleStatut);
router.delete('/:id',            protect, roleMiddleware('admin'), remove);

module.exports = router;
