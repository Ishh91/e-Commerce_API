const Product = require('../models/Product');

// @desc    Upload image for product
// @route   POST /api/upload/:productId
// @access  Private/Admin
exports.uploadImage = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.productId);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    // Add image to product
    product.images.push({
      url: req.file.path,
      publicId: req.file.filename
    });

    await product.save();

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (err) {
    next(err);
  }
};