const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  // service: process.env.EMAIL_SERVICE,
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
  logger: true,
  debug: true,
});

// exports.sendVerificationEmail = async (email, token) => {
//   const verificationUrl = `${process.env.BASE_URL}/verify-email/${token}`;

//   const mailOptions = {
//     from: `"Luma" <${process.env.EMAIL_FROM}>`,
//     to: email,
//     subject: "Verify Your Email Address",
//     html: `
//       <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
//         <h2 style="color: #2D2C3C;">Welcome to Luma!</h2>
//         <p>Please click the button below to verify your email address:</p>
//         <a href="${verificationUrl}" style="display:inline-block;padding:10px 20px;background-color:#2D2C3C;color:white;text-decoration:none;border-radius:5px;margin-top:20px;">
//           Verify Email
//         </a>
//         <p>This link expires in 24 hours.</p>
//       </div>
//     `,
//   };

//   await transporter.sendMail(mailOptions);
// };


exports.sendOTPEmail = async (email, otp, firstName = 'User') => {
  const mailOptions = {
    from: `"Luma" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: "Verify Your Email - OTP Code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; background-color: #f9f9f9;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2D2C3C; margin-bottom: 10px;">Welcome to Luma!</h1>
          <p style="color: #666; font-size: 16px;">Hi ${firstName}, please verify your email address</p>
        </div>
        
        <div style="background-color: white; padding: 30px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
          <h2 style="color: #2D2C3C; margin-bottom: 20px;">Your Verification Code</h2>
          <div style="background-color: #f0f0f0; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; color: #2D2C3C; letter-spacing: 8px;">${otp}</span>
          </div>
          <p style="color: #666; margin-top: 20px;">Enter this code to verify your email address</p>
        </div>
        
        <div style="text-align: center; color: #999; font-size: 14px;">
          <p>This code will expire in <strong>10 minutes</strong></p>
          <p>If you didn't create an account with Luma, please ignore this email.</p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
          <p style="color: #999; font-size: 12px;">© 2024 Luma. All rights reserved.</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`OTP email sent successfully to ${email}`);
  } catch (error) {
    console.error("Error sending OTP email:", error);
    throw error;
  }
};

exports.sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${process.env.BASE_URL}/reset-password/${token}`;

  const mailOptions = {
    from: `"Luma" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: "Password Reset Request",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
        <h2 style="color: #2D2C3C;">Password Reset</h2>
        <p style="margin-bottom: 20px;">You requested a password reset. Click the link below to set a new password:</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #2D2C3C; color: white; text-decoration: none; border-radius: 5px; margin-bottom: 20px;">
          Reset Password
        </a>
        <p style="margin-bottom: 0;">This link will expire in 1 hour.</p>
        <p style="margin-bottom: 0;">If you didn't request this, please ignore this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

exports.sendContactEmail = async ({ name, email, subject, message }) => {
  const mailOptions = {
    from: `"Luma Events" <${process.env.EMAIL_FROM}>`,
    to: process.env.EMAIL_FROM,
    subject: `New Contact Form Submission: ${subject}`,
    text: `
      You have a new contact form submission:
      
      Name: ${name}
      Email: ${email}
      Subject: ${subject}
      Message: ${message}
    `,
    html: `
      <h1>New Contact Form Submission</h1>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Subject:</strong> ${subject}</p>
      <p><strong>Message:</strong></p>
      <p>${message}</p>
    `,
  };

  await transporter.sendMail(mailOptions);
};