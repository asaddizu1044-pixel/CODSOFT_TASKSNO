const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contact.controller');

const {
  validateContact,
  validateQuery,
  validate,
} = require('../middleware/validate');
router.get(
  '/',
  validateQuery,
  validate,
  contactController.getAllContacts
);
router.get(
  '/search',
  contactController.searchContacts
);
router.get(
  '/deleted',
  contactController.getDeletedContacts
);
router.get(
  '/stats',
  contactController.getContactStats
);
router.get(
  '/tag/:tag',
  contactController.getContactsByTag
);
router.get(
  '/:id',
  contactController.getContactById
);
router.post(
  '/',
  validateContact,
  validate,
  contactController.createContact
);
router.post(
  '/bulk',
  contactController.bulkCreateContacts
);
router.put(
  '/:id',
  validateContact,
  validate,
  contactController.updateContact
);
router.patch(
  '/:id/favorite',
  contactController.toggleFavorite
);
router.patch(
  '/:id/restore',
  contactController.restoreContact
);
router.delete(
  '/:id',
  contactController.deleteContact
);
router.delete(
  '/:id/permanent',
  contactController.permanentDeleteContact
);
module.exports = router;