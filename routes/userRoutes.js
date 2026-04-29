const express = require('express');
const multer = require('multer');
const path = require('path');
const {
  registerUser,
  loginUser,
  getUserByEmail,
  updateUser,
  changePassword,
  getUserById,
  uploadAvatar,
} = require('../controllers/userController');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(process.cwd(), 'uploads', 'avatars'));
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname || '');
    const safeEmail = String(req.params.email || 'user')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]/g, '_');

    cb(null, `${safeEmail}_${Date.now()}${extension}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith('image/')) {
    return cb(null, true);
  }

  cb(new Error('Only image files are allowed'));
};

const upload = multer({ storage, fileFilter });

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/view/:id', getUserById);
router.get('/:email', getUserByEmail);
router.put('/:email', updateUser);
router.put('/:email/change-password', changePassword);
router.post('/:email/avatar', upload.single('avatar'), uploadAvatar);

module.exports = router;
