import { Resend } from 'resend';

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  console.log("CONTACT API CALLED");
  
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Missing RESEND_API_KEY environment variable");
    return res.status(500).json({ success: false, message: 'Email service unavailable' });
  }

  const resend = new Resend(apiKey);

  try {
    const { name, email, phone, message } = req.body || {};
    console.log("REQUEST BODY:", req.body);

    // Validate required fields
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }

    // Basic email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email address provided.' });
    }

    // Basic Rate Limiting / Spam Protection
    // Since this is a serverless function without a DB connection directly in this scope,
    // we rely on Resend's internal spam protection and required field validations.
    // A production app might use Vercel KV or Upstash to rate-limit by IP here.

    const timestamp = new Date().toLocaleString();

    const payload = {
      from: 'Contact Form <onboarding@resend.dev>', // Resend default testing domain
      to: 'inamclothmen@gmail.com',
      subject: 'New Contact Form Inquiry - Inam Clothmen',
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Customer Name:</strong> ${name}</p>
        <p><strong>Customer Email:</strong> ${email}</p>
        <p><strong>Phone Number:</strong> ${phone || 'Not provided'}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space: pre-wrap;">${message}</p>
        <br/>
        <p><em>Submitted At: ${timestamp}</em></p>
      `,
      replyTo: email,
    };

    console.log("RESEND REQUEST PAYLOAD:", {
      from: payload.from,
      to: payload.to,
      subject: payload.subject
    });

    console.log("RESEND_API_KEY EXISTS:", !!process.env.RESEND_API_KEY);

    // Send the email using Resend
    const data = await resend.emails.send(payload);

    console.log("RESEND RESPONSE:", data);

    if (data.error) {
      console.log("RESEND ERROR:", data.error);
      return res.status(500).json({ success: false, message: data.error.message || 'Email delivery failed' });
    }

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Server Error:", error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
}
