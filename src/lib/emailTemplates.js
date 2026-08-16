// Reusable base layout for all Ashley's emails
const baseEmailLayout = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      font-family: Arial, Helvetica, sans-serif;
      background-color: #FDFBF7;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      padding: 40px;
      border: 1px solid #eaeaea;
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 1px solid #eaeaea;
    }
    .logo {
      font-family: "Times New Roman", Times, serif;
      font-size: 28px;
      font-weight: bold;
      color: #1a1a1a;
      text-decoration: none;
      letter-spacing: 2px;
    }
    .content {
      color: #333333;
      line-height: 1.6;
      font-size: 15px;
    }
    h1, h2 {
      font-family: "Times New Roman", Times, serif;
      color: #1a1a1a;
      font-weight: normal;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #eaeaea;
      text-align: center;
      color: #888888;
      font-size: 12px;
    }
    .btn {
      display: inline-block;
      background-color: #1a1a1a;
      color: #ffffff !important;
      text-decoration: none;
      padding: 12px 30px;
      margin: 20px 0;
      font-size: 13px;
      letter-spacing: 1px;
      text-transform: uppercase;
    }
    .otp-box {
      background-color: #FDFBF7;
      border: 1px dashed #1a1a1a;
      padding: 15px;
      text-align: center;
      font-size: 24px;
      letter-spacing: 8px;
      font-weight: bold;
      margin: 20px 0;
      color: #1a1a1a;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <a href="${process.env.AUTH_URL || 'http://localhost:3000'}" class="logo">ASHLEY'S</a>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>Ashley's Storefront, Lahore, Pakistan</p>
      <p>This is an automated message, please do not reply.</p>
    </div>
  </div>
</body>
</html>
`;

export const getVerificationEmailHtml = (otp) => {
  return baseEmailLayout(`
    <h2>Verify your email address</h2>
    <p>Thank you for creating an account with Ashley's. To complete your registration and unlock checkout, please use the verification code below:</p>
    <div class="otp-box">${otp}</div>
    <p>This code will expire in 15 minutes.</p>
    <p>If you did not request this, you can safely ignore this email.</p>
  `);
};

export const getPasswordResetEmailHtml = (otp) => {
  return baseEmailLayout(`
    <h2>Reset your password</h2>
    <p>We received a request to reset your password. Use the code below to proceed:</p>
    <div class="otp-box">${otp}</div>
    <p>This code will expire in 15 minutes.</p>
    <p>If you did not request a password reset, please ignore this email or contact support if you have concerns.</p>
  `);
};

export const getOrderConfirmationHtml = (order, user) => {
  // We'll format the items nicely
  const itemsHtml = order.orderItems.map(item => `
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #eaeaea;">
        <strong>${item.product.name}</strong> ${item.variant ? `(${item.variant.option1Value || ''} ${item.variant.option2Value || ''})` : ''}<br>
        <span style="color: #666;">Qty: ${item.quantity}</span>
      </td>
      <td style="padding: 10px 0; border-bottom: 1px solid #eaeaea; text-align: right;">
        Rs. ${item.priceAtPurchase.toLocaleString()}
      </td>
    </tr>
  `).join('');

  return baseEmailLayout(`
    <h2>Thank you for your order, ${user.name || 'Valued Customer'}!</h2>
    <p>Your order <strong>#${order.id.slice(-8).toUpperCase()}</strong> has been successfully placed. We will notify you once it ships.</p>
    
    <h3 style="margin-top: 30px; font-family: 'Times New Roman', Times, serif;">Order Summary</h3>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
      ${itemsHtml}
      <tr>
        <td style="padding: 15px 0 0 0; font-weight: bold;">Total</td>
        <td style="padding: 15px 0 0 0; text-align: right; font-weight: bold; font-size: 18px;">
          Rs. ${order.totalAmount.toLocaleString()}
        </td>
      </tr>
    </table>
    
    <a href="${process.env.AUTH_URL || 'http://localhost:3000'}/account" class="btn">View Order Details</a>
  `);
};

export const getOrderStatusUpdateHtml = (order, status) => {
  let message = "";
  if (status === "PROCESSING") message = "Your order is now being processed and packed.";
  else if (status === "SHIPPED") message = "Good news! Your order has been shipped and is on its way to you.";
  else if (status === "DELIVERED") message = "Your order has been delivered. We hope you love your purchase!";
  else if (status === "CANCELLED") message = "Your order has been cancelled. If you have questions, please contact support.";
  else message = `Your order status has been updated to ${status}.`;

  return baseEmailLayout(`
    <h2>Order Status Update</h2>
    <p>Your order <strong>#${order.id.slice(-8).toUpperCase()}</strong> has a new status.</p>
    <p style="padding: 15px; border-left: 4px solid #1a1a1a; background-color: #f9f9f9;">
      <strong>${message}</strong>
    </p>
    <p>You can check the full details of your order in your account.</p>
    <a href="${process.env.AUTH_URL || 'http://localhost:3000'}/account" class="btn">View Order Details</a>
  `);
};

export const getAdminNewOrderAlertHtml = (order, customer) => {
  return baseEmailLayout(`
    <h2 style="color: #CC0000;">New Order Received Alert</h2>
    <p><strong>Order ID:</strong> #${order.id.slice(0, 8).toUpperCase()}</p>
    <p><strong>Customer:</strong> ${customer.name || 'Guest'} (${customer.email})</p>
    <p><strong>Payment Method:</strong> ${order.paymentMethod}</p>
    <p><strong>Total Amount:</strong> Rs. ${order.totalAmount.toLocaleString()}</p>
    
    <h3 style="margin-top: 30px; font-family: Georgia, serif; font-weight: normal; border-bottom: 1px solid #EAE5DF; padding-bottom: 10px;">Action Required</h3>
    <p>Please log in to the admin dashboard to review the order details and process the shipment.</p>
    
    <div style="text-align: center; margin-top: 30px;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin/orders" style="background-color: #CC0000; color: #ffffff; padding: 14px 28px; text-decoration: none; display: inline-block; font-family: sans-serif; font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; border-radius: 2px;">Open Admin Dashboard</a>
    </div>
  `);
};

export const getAdminPaymentProofAlertHtml = (orderId, fileUrl, customerName, customerEmail) => {
  return baseEmailLayout(`
    <h2 style="color: #D4AF37;">Payment Proof Uploaded</h2>
    <p><strong>Order ID:</strong> #${orderId.slice(0, 8).toUpperCase()}</p>
    <p><strong>Customer:</strong> ${customerName || 'Guest'} (${customerEmail})</p>
    <p>The customer has just uploaded a Bank Transfer receipt for this order.</p>
    
    <div style="text-align: center; margin: 30px 0;">
      <img src="${fileUrl}" alt="Payment Proof" style="max-width: 100%; border: 1px solid #EAE5DF;" />
    </div>

    <h3 style="margin-top: 30px; font-family: Georgia, serif; font-weight: normal; border-bottom: 1px solid #EAE5DF; padding-bottom: 10px;">Action Required</h3>
    <p>Please verify the transaction in your bank account, then log in to the admin dashboard to approve the order.</p>
    
    <div style="text-align: center; margin-top: 30px;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin/orders" style="background-color: #1A1A1A; color: #ffffff; padding: 14px 28px; text-decoration: none; display: inline-block; font-family: sans-serif; font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; border-radius: 2px;">Open Admin Dashboard</a>
    </div>
  `);
};
