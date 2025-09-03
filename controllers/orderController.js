const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');
const { sendOrderConfirmationEmail } = require('../utils/sendEmail');

// @desc    Get user's orders
// @route   GET /api/orders
// @access  Private
exports.getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).populate('items.product');

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Make sure user owns the order or is admin
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to access this order' });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    const userId = req.user.id;
    
    // If items are not provided, use the user's cart
    let orderItems = items;
    let total = 0;

    if (!items || items.length === 0) {
      const cart = await Cart.findOne({ user: userId }).populate('items.product').session(session);
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ success: false, message: 'No items in cart' });
      }
      
      orderItems = cart.items.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        price: item.product.price
      }));
      
      total = cart.total;
    } else {
      // Calculate order total and check inventory
      for (const item of orderItems) {
        const product = await Product.findById(item.product).session(session);
        if (!product || product.inventoryCount < item.quantity) {
          throw new Error(`Insufficient inventory for product: ${product.name}`);
        }
        item.price = product.price;
        total += product.price * item.quantity;
      }
    }
    
    // Create order
    const order = new Order({
      user: userId,
      items: orderItems,
      total,
      shippingAddress,
      paymentMethod
    });
    
    await order.save({ session });
    
    // Update inventory
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { inventoryCount: -item.quantity } },
        { session }
      );
    }
    
    // Clear user's cart
    await Cart.findOneAndUpdate(
      { user: userId },
      { $set: { items: [], total: 0 } },
      { session }
    );
    
    await session.commitTransaction();
    session.endSession();
    
    // Populate order items for email
    await order.populate('items.product');
    
    // Send confirmation email
    const user = await User.findById(userId);
    await sendOrderConfirmationEmail(user.email, order);
    
    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    // Only abort if the transaction is active
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id
// @access  Private/Admin
exports.updateOrder = async (req, res, next) => {
  try {
    let order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, {
      new: true,
      runValidators: true
    }).populate('items.product');

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (err) {
    next(err);
  }
};