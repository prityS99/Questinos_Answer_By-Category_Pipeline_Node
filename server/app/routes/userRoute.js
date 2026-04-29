const express = require('express');
const auth = require('../controller/auth'); // You imported it as 'auth'
const upload = require('../middleware/upload');
const authCheck = require('../middleware/authMiddleware');

const router = express.Router();

// FIX: Change Cauth to auth
router.post("/signup", upload.single("profileImage"), auth.signup); 
router.get("/verify/:token", auth.verifyEmail);
router.post('/login', auth.login);
router.post('/updateprofileimage', authCheck, auth.updateProfileImage);
router.get("/dashboard",authCheck, auth.dashboard);

module.exports = router;