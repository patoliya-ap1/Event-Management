import nodemailer from "nodemailer";

export const sendApprovalEmail = async (booking: any) => {
  try {
    const { user, event, id: bookingId } = booking;
    
    // Create transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.NODEMAILER_USER,
        pass: process.env.NODEMAILER_PASS,
      },
    });

    const formattedDate = new Date(event.date).toLocaleDateString("en-IN", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
    });
    const shortId = bookingId.toString().slice(-8).toUpperCase();

    const mailOptions = {
      from: `"EventHub" <${process.env.NODEMAILER_USER}>`,
      to: user.email,
      subject: `Your Booking is Approved 🎉 - EventHub`,
      html: `
        <div style="font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #f4f7f6; padding: 40px 20px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            
            <!-- Header -->
            <div style="background-color: #10b981; padding: 30px; text-align: center; color: #ffffff;">
              <h1 style="margin: 0; font-size: 28px; letter-spacing: 1px;">EventHub</h1>
              <p style="margin: 5px 0 0; opacity: 0.9;">Booking Approved!</p>
            </div>

            <!-- Body -->
            <div style="padding: 40px 30px;">
              <p style="font-size: 16px; color: #333; margin-top: 0;">Hi <strong>${user.name}</strong>,</p>
              <p style="font-size: 15px; color: #555; line-height: 1.6;">
                Great news! The administrator has reviewed and <strong>approved</strong> your booking for <strong>${event.title}</strong>.
              </p>
              
              <div style="background-color: #ecfdf5; border-left: 4px solid #10b981; padding: 15px 20px; margin: 25px 0; border-radius: 4px;">
                <p style="margin: 0; color: #047857; font-size: 14px; line-height: 1.5;">
                   Your seats have been finalized and reserved. We look forward to seeing you at the event!
                </p>
              </div>

              <!-- Booking Details Snapshot -->
              <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 30px 0;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Booking Reference</td>
                    <td style="padding: 8px 0; color: #111827; font-size: 14px; text-align: right; font-weight: 600;">INV-${shortId}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Event Name</td>
                    <td style="padding: 8px 0; color: #111827; font-size: 14px; text-align: right; font-weight: 600;">${event.title}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Event Date</td>
                    <td style="padding: 8px 0; color: #111827; font-size: 14px; text-align: right; font-weight: 600;">${formattedDate}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Status</td>
                    <td style="padding: 8px 0; color: #10b981; font-size: 14px; text-align: right; font-weight: bold;">APPROVED</td>
                  </tr>
                </table>
              </div>
            </div>

            <!-- Footer -->
            <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #eee;">
              <p style="font-size: 12px; color: #999; margin: 0;">&copy; ${new Date().getFullYear()} EventHub. All rights reserved.</p>
            </div>

          </div>
        </div>
      `,
    };

    // Send it asynchronously without holding up the request
    transporter.sendMail(mailOptions).catch(err => {
      console.error("Failed to send approval email behind the scenes:", err);
    });

  } catch (error) {
    console.error("Error generating approval email:", error);
  }
};
