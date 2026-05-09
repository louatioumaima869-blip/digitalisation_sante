const router = require('express').Router();
const ctrl = require('../controllers/dependance.controller');
const { authorize : authMiddleware  } = require('../middleware/auth.middleware');
const {roleMiddleware} = require('../middleware/role.middleware');
router.get('/programme/:programmeId', authMiddleware, ctrl.getDependances);
router.get('/programme/:programmeId/chaine-critique', authMiddleware, ctrl.getChaineCritique);
router.post('/', authMiddleware, roleMiddleware('Administrateur Central','Gestionnaire Programme'), ctrl.creerDependance);
router.delete('/:dependanceId', authMiddleware, roleMiddleware('Administrateur Central'), ctrl.supprimerDependance);
module.exports = router;
