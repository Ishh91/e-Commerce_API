const express = require('express');
const { uploadImage } = require('../controllers/uploadController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/:productId', protect, authorize('admin'), upload.single('image'), uploadImage);

module.exports = router;