const nodemailer = require('nodemailer');
const sendGridTransport = require('nodemailer-sendgrid-transport');

const transporter = nodemailer.createTransport(
  sendGridTransport({
    auth: {
      api_key: process.env.SENDGRID_API_KEY
    }
  })
);

const sendOrderConfirmationEmail = async (email, order) => {
  const mailOptions = {
    to: email,
    from: process.env.SENDER_EMAIL,
    subject: `Order Confirmation - #${order._id}`,
    html: `
      <h2>Thank you for your order!</h2>
      <p>Your order has been received and is being processed.</p>
      <h3>Order Details:</h3>
      <p>Order ID: ${order._id}</p>
      <p>Total: $${order.total}</p>
      <p>We'll notify you once your order ships.</p>
    `
  };
  
  try {
    await transporter.sendMail(mailOptions);
    console.log('Order confirmation email sent');
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

module.exports = { sendOrderConfirmationEmail };