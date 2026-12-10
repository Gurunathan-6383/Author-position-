const express = require('express');
const validate = require('../middleware/validate');
const { loginLimiter } = require('../middleware/rateLimits');
const { authenticate } = require('../middleware/auth');
const { loginSchema, passwordChangeSchema } = require('../validators/schemas');
const controller = require('../controllers/authController');

const router = express.Router();

router.post('/login', loginLimiter, validate(loginSchema), controller.login);
router.get('/me', authenticate, controller.me);
router.put('/password', authenticate, validate(passwordChangeSchema), controller.changePassword);

module.exports = router;
