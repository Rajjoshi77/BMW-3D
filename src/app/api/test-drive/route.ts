import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { name, email, phone, date, carName } = await req.json();

    if (!name || !email || !phone || !date) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.sendgrid.net',
      port: 587,
      auth: {
        user: 'apikey',
        pass: process.env.SENDGRID_API_KEY,
      },
    });

    const mailOptions = {
      from: 'rajjoshi94380@gmail.com',
      to: email,
      subject: `Test Drive Confirmation: ${carName}`,
      text: `
        Hello ${name},
        
        Thank you for booking a test drive with BMW Virtual Showroom.
        We have received your request and a representative will contact you shortly to confirm the details.
        
        Request Details:
        Car Model: ${carName}
        Phone: ${phone}
        Preferred Date: ${date}
      `,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #111;">
          <h2 style="color: #1C69D4;">Test Drive Confirmation</h2>
          <p>Hello ${name},</p>
          <p>Thank you for booking a test drive with the BMW Virtual Showroom. We have received your request and a representative will contact you shortly to confirm the details.</p>
          <table style="width: 100%; max-width: 500px; border-collapse: collapse; margin-top: 20px;">
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Car Model</strong></td>
              <td style="padding: 10px; border-bottom: 1px solid #eee;">${carName}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Phone</strong></td>
              <td style="padding: 10px; border-bottom: 1px solid #eee;">${phone}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Preferred Date</strong></td>
              <td style="padding: 10px; border-bottom: 1px solid #eee;">${date}</td>
            </tr>
          </table>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);

    return NextResponse.json({
      success: true,
      messageId: info.messageId
    }, { status: 200 });

  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json({ error: 'Failed to send request.' }, { status: 500 });
  }
}
