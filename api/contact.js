import nodemailer from 'nodemailer';
import { Resend } from 'resend';

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { name, email, phone, subject, message } = req.body || {};

    // Validate required fields
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }

    // Basic email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email address provided.' });
    }

    const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    const recipientEmail = 'inamclothmen@gmail.com';
    const gmailUser = process.env.GMAIL_USER || recipientEmail;
    const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_PASS || process.env.GMAIL_APP_PASS;

    // Check if Gmail Nodemailer credentials exist
    if (gmailPass) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });

      const mailOptions = {
        from: `"${name}" <${gmailUser}>`,
        to: recipientEmail,
        replyTo: email,
        subject: `[Website Inquiry] ${subject || 'New Contact Message'} - ${name}`,
        html: `
          <div style="font-family: 'Poppins', Arial, sans-serif; padding: 24px; color: #1C1B19; max-width: 600px; border: 1px solid #F0EAE1; borderRadius: 16px; background-color: #ffffff;">
            <div style="border-bottom: 2px solid #C5A880; padding-bottom: 12px; margin-bottom: 20px;">
              <h2 style="color: #1C1B19; margin: 0; font-size: 20px; font-weight: 600;">
                INAM Cloth Mens — New Contact Inquiry
              </h2>
              <span style="color: #C5A880; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase;">
                Official Client Message
              </span>
            </div>
            
            <p style="margin: 8px 0; font-size: 14px;"><strong>Customer Name:</strong> ${name}</p>
            <p style="margin: 8px 0; font-size: 14px;"><strong>Customer Email:</strong> <a href="mailto:${email}" style="color: #C5A880; text-decoration: none;">${email}</a></p>
            <p style="margin: 8px 0; font-size: 14px;"><strong>Phone Number:</strong> ${phone || 'Not Provided'}</p>
            <p style="margin: 8px 0; font-size: 14px;"><strong>Subject:</strong> ${subject || 'General Inquiry'}</p>
            
            <div style="margin-top: 20px; padding: 16px; background-color: #FAF9F6; border-left: 4px solid #C5A880; border-radius: 8px;">
              <p style="margin: 0 0 6px 0; font-size: 11px; color: #C5A880; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">Message Details</p>
              <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${message}</p>
            </div>
            
            <p style="margin-top: 24px; font-size: 11px; color: #888888; border-top: 1px solid #F0EAE1; padding-top: 12px;">
              Received At: ${timestamp} IST | Sent via inamclothmen.com
            </p>
          </div>
        `,
      };

      const info = await transporter.sendMail(mailOptions);
      return res.status(200).json({ success: true, message: 'Message sent successfully!', messageId: info.messageId });
    }

    // Fallback: Check if Resend API Key exists
    const apiKey = process.env.RESEND_API_KEY;
    if (apiKey) {
      const resend = new Resend(apiKey);
      const data = await resend.emails.send({
        from: 'Contact Form <onboarding@resend.dev>',
        to: recipientEmail,
        subject: `[Website Inquiry] ${subject || 'New Contact Message'} - ${name}`,
        replyTo: email,
        html: `
          <h2>New Contact Form Submission</h2>
          <p><strong>Customer Name:</strong> ${name}</p>
          <p><strong>Customer Email:</strong> ${email}</p>
          <p><strong>Phone Number:</strong> ${phone || 'Not provided'}</p>
          <p><strong>Subject:</strong> ${subject || 'General Inquiry'}</p>
          <p><strong>Message:</strong></p>
          <p style="white-space: pre-wrap;">${message}</p>
          <br/>
          <p><em>Submitted At: ${timestamp}</em></p>
        `,
      });

      if (data.error) {
        return res.status(500).json({ success: false, message: data.error.message || 'Email delivery failed' });
      }

      return res.status(200).json({ success: true, data });
    }

    // Neither credential configured
    return res.status(500).json({ 
      success: false, 
      message: 'Email service configuration incomplete.' 
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Internal Server Error' });
  }
}
