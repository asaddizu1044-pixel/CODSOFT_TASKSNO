const express = require('express');

const router = express.Router();

const authController = require('../controllers/auth.controller');

const {
  validateUser,
} = require('../middleware/validate');

const {
  protect,
} = require('../middleware/auth');


router.post(
  '/register',
  validateUser,
  authController.register
);


router.post(
  '/login',
  authController.login
);


router.get(
  '/me',
  protect,
  authController.getMe
);

module.exports = router;