const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  }
}, {
  _id: true // Ensure each item has its own ID
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [cartItemSchema],
  total: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Method to calculate total
cartSchema.methods.calculateTotal = async function() {
  await this.populate('items.product');
  this.total = this.items.reduce((total, item) => {
    return total + (item.product.price * item.quantity);
  }, 0);
  return this.save();
};

// Method to find item by product ID
cartSchema.methods.findItemByProduct = function(productId) {
  return this.items.find(item => item.product.toString() === productId.toString());
};

// Method to find item by item ID
cartSchema.methods.findItemById = function(itemId) {
  return this.items.id(itemId); // Use Mongoose's built-in id() method
};

module.exports = mongoose.model('Cart', cartSchema);