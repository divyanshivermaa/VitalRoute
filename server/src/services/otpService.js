import twilio from 'twilio';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envPath });

// Initialize Twilio client if credentials exist
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && 
  twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Email transporter setup
const emailTransporter = process.env.SMTP_HOST ? nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  },
  tls: {
    // Do not fail on invalid certs
    rejectUnauthorized: process.env.NODE_ENV === 'production'
  },
  debug: process.env.NODE_ENV !== 'production' // Show debug info in development
}) : null;

export const sendOtp = async (phone, email, otp) => {
  try {
    // Always log the OTP in development for testing
    if (process.env.NODE_ENV !== 'production') {
      console.log('\n📧 [DEV] OTP for Testing:', {
        '🔑 OTP': otp,
        '📱 Phone': phone || 'Not provided',
        '📧 Email': email || 'Not provided',
        '⏳ Expires in': '10 minutes'
      });
      console.log('💡 Tip: In development, you can use the OTP above to verify\n');
    }

    // Try to send SMS if phone is provided
    if (phone && twilioClient) {
      try {
        await twilioClient.messages.create({
          body: `Your verification code is: ${otp}`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: phone
        });
        console.log(`✅ SMS sent to ${phone}`);
      } catch (smsError) {
        console.warn('⚠️  SMS sending failed (continuing with email):', smsError.message);
      }
    }
    
    // Try to send email if email is provided
    if (email && emailTransporter) {
      try {
        const mailOptions = {
          from: process.env.EMAIL_FROM || 'noreply@innotech.com',
          to: email,
          subject: 'Your Verification Code',
          text: `Your verification code is: ${otp}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
              <h2 style="color: #2c3e50;">🔐 Your Verification Code</h2>
              <p>Please use the following verification code to complete your signup or password reset:</p>
              <div style="background: #f8f9fa; padding: 20px; text-align: center; margin: 20px 0; font-size: 28px; font-weight: bold; letter-spacing: 5px; color: #2c3e50; border: 1px dashed #ccc; border-radius: 4px;">
                ${otp}
              </div>
              <p style="color: #7f8c8d; font-size: 14px;">This code will expire in 10 minutes.</p>
              <p style="color: #7f8c8d; font-size: 12px; border-top: 1px solid #eee; padding-top: 15px; margin-top: 20px;">
                If you didn't request this code, you can safely ignore this email.
              </p>
            </div>
          `
        };

        await emailTransporter.sendMail(mailOptions);
        console.log(`✅ Verification email sent to ${email}`);
        return true;
      } catch (emailError) {
        console.error('❌ Email sending failed:', emailError);
        // In development, continue even if email fails
        if (process.env.NODE_ENV !== 'production') {
          return true;
        }
        throw emailError;
      }
    }
    
    return true;
  } catch (error) {
    console.error('❌ Error in sendOtp:', error);
    
    // In development, don't break the flow if providers fail
    if (process.env.NODE_ENV !== 'production') {
      console.log('⚠️  [DEV] OTP for testing:', { otp });
      return true;
    }
    
    throw error; // Re-throw in production
  }
};

export const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));
