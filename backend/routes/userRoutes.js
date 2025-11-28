const express = require('express');
const router = express.Router();
const { login, createUser, getUsers, deleteUser } = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/auth/login', login);
router.route('/users').get(protect, admin, getUsers).post(protect, admin, createUser);
router.route('/users/:id').delete(protect, admin, deleteUser);

module.exports = router;
