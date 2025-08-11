// const axios = require('axios');
// const Payment = require('../models/payment.model');
// const User = require('../models/User');

// exports.initiatePayment = async (req, res) => {
//   try {
//     const { amount } = req.body;
//     // Fetch user details from database
//     const user = await User.findById(req.user.id);
//     if (!user) {
//       return res.status(404).json({ message: 'User not found' });
//     }
//     const email = user.email;
//     const name = user.fullName;
//     const phone_number = user.phone;
//     const tx_ref = 'MC-' + Date.now();
//     const response = await axios.post(
//       'https://api.flutterwave.com/v3/payments',
//       {
//         tx_ref,
//         amount,
//         currency: 'NGN',
//         redirect_url: 'http://localhost:',
//         customer: { email, name, phonenumber: phone_number },
//         customizations: {
//           title: 'Tickets Payment',
//           description: 'Payment for tickets',
//           logo: 'https://flutterwave.com/images/logo-colored.svg',
//         },
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${process.env.FLW_SECRET_KEY}`,
//           'Content-Type': 'application/json',
//         },
//       }
//     );

//     await Payment.create({
//       tx_ref,
//       amount,
//       currency: 'NGN',
//       email,
//       name,
//       phone_number,
//       payment_link: response.data.data.link,
//       payment_response: response.data,
//       status: 'pending',
//     });

//     res.json({ link: response.data.data.link });
//   } catch (error) {
//     res.status(500).json({ error: error.response?.data || error.message });
//   }
// };

// exports.paymentCallback = async (req, res) => {
//   const { status, tx_ref, transaction_id } = req.query;
//   try {
//     if (status === 'successful') {
//       const verifyRes = await axios.get(
//         `https://api.flutterwave.com/v3/transactions/${transaction_id}/verify`,
//         {
//           headers: {
//             Authorization: `Bearer ${process.env.FLW_SECRET_KEY}`,
//             'Content-Type': 'application/json',
//           },
//         }
//       );
//       const payment = await Payment.findOne({ tx_ref });
//       if (
//         verifyRes.data.data.status === 'successful' &&
//         payment &&
//         verifyRes.data.data.amount === payment.amount &&
//         verifyRes.data.data.currency === payment.currency
//       ) {
//         payment.status = 'successful';
//         payment.payment_response = verifyRes.data;
//         await payment.save();
//         return res.redirect(`/payment-callback?status=success&tx_ref=${tx_ref}`);
//       } else {
//         if (payment) {
//           payment.status = 'failed';
//           payment.payment_response = verifyRes.data;
//           await payment.save();
//         }
//         return res.redirect(`/payment-callback?status=failed&tx_ref=${tx_ref}`);
//       }
//     } else {
//       await Payment.findOneAndUpdate({ tx_ref }, { status: 'failed' });
//       return res.redirect(`/payment-callback?status=failed&tx_ref=${tx_ref}`);
//     }
//   } catch (err) {
//     await Payment.findOneAndUpdate({ tx_ref }, { status: 'error' });
//     return res.redirect(`/payment-callback?status=error&tx_ref=${tx_ref}`);
//   }
// };




const axios = require('axios');
const Payment = require('../models/payment.model');
const User = require('../models/User');

exports.initiatePayment = async (req, res) => {
  try {
    const { amount, eventId, ticketType, quantity } = req.body;
    
    // Fetch user details from database
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const email = user.email;
    const name = user.fullName || `${user.firstName} ${user.lastName}`;
    const phone_number = user.phone;
    const tx_ref = 'MC-' + Date.now();
    
    // Get the correct redirect URL based on environment
    const baseUrl = process.env.NODE_ENV === 'production' 
      ? process.env.FRONTEND_URL || 'https://your-domain.com'
      : 'http://localhost:3000';
    
    const response = await axios.post(
      'https://api.flutterwave.com/v3/payments',
      {
        tx_ref,
        amount,
        currency: 'NGN',
        redirect_url: `${baseUrl}/payment-callback`,
        customer: { email, name, phonenumber: phone_number },
        customizations: {
          title: 'Event Ticket Payment',
          description: `Payment for ${ticketType} ticket(s)`,
          logo: 'https://your-logo-url.com/logo.png',
        },
        meta: {
          eventId,
          ticketType,
          quantity,
          userId: req.user.id
        }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.FLW_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    // Save payment record
    await Payment.create({
      tx_ref,
      amount,
      currency: 'NGN',
      email,
      name,
      phone_number,
      payment_link: response.data.data.link,
      payment_response: response.data,
      status: 'pending',
      eventId,
      ticketType,
      quantity,
      userId: req.user.id
    });

    res.json({ 
      success: true,
      link: response.data.data.link,
      tx_ref 
    });
  } catch (error) {
    console.error('Payment initiation error:', error);
    res.status(500).json({ 
      success: false,
      error: error.response?.data || error.message 
    });
  }
};

exports.paymentCallback = async (req, res) => {
  const { status, tx_ref, transaction_id } = req.query;
  
  try {
    if (status === 'successful') {
      // Verify the transaction with Flutterwave
      const verifyRes = await axios.get(
        `https://api.flutterwave.com/v3/transactions/${transaction_id}/verify`,
        {
          headers: {
            Authorization: `Bearer ${process.env.FLW_SECRET_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );
      
      const payment = await Payment.findOne({ tx_ref });
      
      if (
        verifyRes.data.data.status === 'successful' &&
        payment &&
        verifyRes.data.data.amount === payment.amount &&
        verifyRes.data.data.currency === payment.currency
      ) {
        // Update payment status
        payment.status = 'successful';
        payment.payment_response = verifyRes.data;
        payment.transactionId = transaction_id;
        await payment.save();
        
        // Here you can add logic to:
        // 1. Create ticket records
        // 2. Send confirmation email
        // 3. Update event ticket sales
        
        return res.redirect(`/payment-callback?status=success&tx_ref=${tx_ref}`);
      } else {
        // Payment verification failed
        if (payment) {
          payment.status = 'failed';
          payment.payment_response = verifyRes.data;
          await payment.save();
        }
        return res.redirect(`/payment-callback?status=failed&tx_ref=${tx_ref}`);
      }
    } else {
      // Payment was not successful
      await Payment.findOneAndUpdate(
        { tx_ref }, 
        { 
          status: 'failed',
          payment_response: { status, transaction_id }
        }
      );
      return res.redirect(`/payment-callback?status=failed&tx_ref=${tx_ref}`);
    }
  } catch (err) {
    console.error('Payment callback error:', err);
    await Payment.findOneAndUpdate(
      { tx_ref }, 
      { 
        status: 'error',
        payment_response: { error: err.message }
      }
    );
    return res.redirect(`/payment-callback?status=error&tx_ref=${tx_ref}`);
  }
};

// New function to get user's payment history
exports.getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('eventId', 'title banner schedule');
    
    res.json({
      success: true,
      payments
    });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};