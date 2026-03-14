// services/emailService.js
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create Gmail transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false, // true for 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false // Allow self-signed certificates
  }
});

// Verify connection on startup
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email Service Error:', error.message);
  } else {
    console.log('✅ Email Service Ready - Gmail SMTP Connected');
  }
});

/**
 * Send property approval email
 * @param {string} userEmail - Owner's email
 * @param {string} userName - Owner's name
 * @param {string} propertyTitle - Property title
 * @returns {Promise<object>}
 */
export const sendApprovalEmail = async (userEmail, userName, propertyTitle) => {
  try {
    if (!userEmail) {
      throw new Error('User email is required');
    }

    const mailOptions = {
      from: `"Kirada Guryaha" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: '✅ Property Approved - Guri Kaaga Waa La Ansixiyay',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
          <div style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            
            <!-- Header with Somali flag colors -->
            <div style="background: linear-gradient(135deg, #6B8E4C 0%, #418FDE 50%, #FFFFFF 100%); padding: 30px 20px; text-align: center;">
              <h1 style="color: #221410; margin: 0; font-size: 28px; text-shadow: 1px 1px 2px rgba(0,0,0,0.1);">🇸🇴 Kirada Guryaha</h1>
              <p style="color: #221410; margin: 5px 0 0; opacity: 0.9;">Real Estate Somalia</p>
            </div>
            
            <!-- Content -->
            <div style="padding: 30px;">
              <h2 style="color: #221410; margin-top: 0; font-size: 24px;">Hello ${userName}! 👋</h2>
              
              <div style="background-color: #D4755B; height: 4px; width: 60px; margin: 20px 0;"></div>
              
              <p style="color: #4B5563; font-size: 16px; line-height: 1.6;">
                Good news! Your property has been reviewed and <strong style="color: #D4755B;">approved</strong>.
              </p>
              
              <!-- Property Card -->
              <div style="background-color: #f9f9f9; border-left: 4px solid #D4755B; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0;">
                <p style="margin: 0; color: #221410; font-size: 18px; font-weight: bold;">"${propertyTitle}"</p>
                <p style="margin: 10px 0 0; color: #6B7280; font-size: 14px;">✓ Approved and now live on our platform</p>
              </div>
              
              <!-- Somali Translation -->
              <div style="background-color: #FEF3C7; padding: 15px; border-radius: 8px; margin: 25px 0;">
                <p style="margin: 0; color: #92400E; font-size: 15px; font-style: italic;">
                  🇸🇴 <strong>Af-Soomaali:</strong> "Guri kaaga "${propertyTitle}" waa la ansixiyay. Hadda wuu ka muuqdaa website-keena."
                </p>
              </div>
              
              <!-- CTA Button -->
              <div style="text-align: center; margin: 35px 0 25px;">
                <a href="https://kiradaguryaha.com/properties" 
                   style="background-color: #D4755B; color: white; padding: 14px 35px; text-decoration: none; border-radius: 50px; font-weight: bold; font-size: 16px; display: inline-block; box-shadow: 0 2px 4px rgba(212,117,91,0.3);">
                  View Your Property →
                </a>
              </div>
              
              <!-- Footer -->
              <div style="border-top: 1px solid #E6E0DA; padding-top: 25px; text-align: center;">
                <p style="color: #6B7280; font-size: 13px; margin: 0;">
                  Kirada Guryaha - Helping Somalis find their dream home 🏠
                </p>
                <p style="color: #9CA3AF; font-size: 12px; margin: 10px 0 0;">
                  Mogadishu, Somalia | © 2024 All rights reserved
                </p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Approval email sent to ${userEmail}:`, info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Approval email failed:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send property rejection email with reason
 * @param {string} userEmail - Owner's email
 * @param {string} userName - Owner's name
 * @param {string} propertyTitle - Property title
 * @param {string} reason - Rejection reason
 * @returns {Promise<object>}
 */
export const sendRejectionEmail = async (userEmail, userName, propertyTitle, reason) => {
  try {
    if (!userEmail) {
      throw new Error('User email is required');
    }

    const mailOptions = {
      from: `"Kirada Guryaha" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: '❌ Property Update - Guri Kaaga',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
          <div style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            
            <!-- Header -->
            <div style="background-color: #DC2626; padding: 30px 20px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px;">Kirada Guryaha</h1>
              <p style="color: white; margin: 5px 0 0; opacity: 0.9;">Real Estate Somalia</p>
            </div>
            
            <!-- Content -->
            <div style="padding: 30px;">
              <h2 style="color: #221410; margin-top: 0;">Hello ${userName},</h2>
              
              <p style="color: #4B5563; font-size: 16px; line-height: 1.6;">
                Thank you for submitting your property to Kirada Guryaha. After review, we regret to inform you that:
              </p>
              
              <!-- Property Info -->
              <div style="background-color: #f9f9f9; padding: 20px; margin: 20px 0; border-radius: 8px;">
                <p style="margin: 0 0 10px 0; color: #221410; font-weight: bold;">Property: "${propertyTitle}"</p>
                <p style="margin: 0; color: #6B7280;">Could not be approved at this time.</p>
              </div>
              
              <!-- Reason Card -->
              <div style="background-color: #FEF2F2; border: 1px solid #FECACA; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p style="color: #991B1B; margin: 0 0 10px 0; font-weight: bold;">📝 Reason for rejection:</p>
                <p style="color: #4B5563; margin: 0; background-color: white; padding: 15px; border-radius: 6px; border-left: 4px solid #DC2626;">
                  "${reason}"
                </p>
              </div>
              
              <!-- Somali Translation -->
              <div style="background-color: #FEF3C7; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; color: #92400E;">
                  🇸🇴 <strong>Af-Soomaali:</strong> "Guri kaaga waa la diiday sababta: ${reason}. Fadlan sax oo dib u soo gudbi."
                </p>
              </div>
              
              <!-- Next Steps -->
              <div style="margin: 30px 0;">
                <p style="color: #221410; font-weight: bold; margin-bottom: 10px;">Next steps:</p>
                <ul style="color: #4B5563; padding-left: 20px;">
                  <li style="margin-bottom: 8px;">✏️ Make the suggested changes</li>
                  <li style="margin-bottom: 8px;">📤 Resubmit your property</li>
                  <li style="margin-bottom: 8px;">⏱️ We'll review it within 24 hours</li>
                </ul>
              </div>
              
              <!-- CTA Button -->
              <div style="text-align: center; margin: 35px 0;">
                <a href="https://kiradaguryaha.com/dashboard" 
                   style="background-color: #D4755B; color: white; padding: 14px 35px; text-decoration: none; border-radius: 50px; font-weight: bold; display: inline-block;">
                  Go to Dashboard →
                </a>
              </div>
              
              <!-- Footer -->
              <div style="border-top: 1px solid #E6E0DA; padding-top: 25px; text-align: center;">
                <p style="color: #6B7280; font-size: 13px; margin: 0;">
                  Need help? Reply to this email or contact support@kiradaguryaha.com
                </p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Rejection email sent to ${userEmail}:`, info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Rejection email failed:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Test email configuration
 * @param {string} testEmail - Email to send test to
 */
export const testEmailConfig = async (testEmail) => {
  try {
    const result = await sendApprovalEmail(
      testEmail,
      'Test User',
      'Test Property - Villa Hodan'
    );
    return result;
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export default {
  sendApprovalEmail,
  sendRejectionEmail,
  testEmailConfig
};