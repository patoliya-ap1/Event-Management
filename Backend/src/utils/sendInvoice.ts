import nodemailer from "nodemailer";

export const sendInvoiceEmail = async (booking: any) => {
  try {
    const { user, event, id: bookingId, seats, createdAt } = booking;
    
    // Create transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.NODEMAILER_USER,
        pass: process.env.NODEMAILER_PASS,
      },
    });

    const totalAmount = event.price * seats;
    const formattedDate = new Date(event.date).toLocaleDateString("en-IN", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
    });
    const bookingDate = new Date(createdAt).toLocaleDateString("en-IN");
    const shortId = bookingId.toString().slice(-8).toUpperCase();

    const mailOptions = {
      from: `"EventHub" <${process.env.NODEMAILER_USER}>`,
      to: user.email,
      subject: `Your Invoice for ${event.title} - EventHub`,
      html: `
        <div style="font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #f4f7f6; padding: 40px 20px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            
            <!-- Header -->
            <div style="background-color: #6366f1; padding: 30px; text-align: center; color: #ffffff;">
              <h1 style="margin: 0; font-size: 28px; letter-spacing: 1px;">EventHub</h1>
              <p style="margin: 5px 0 0; opacity: 0.9;">Booking Invoice</p>
            </div>

            <!-- Body -->
            <div style="padding: 40px 30px;">
              <p style="font-size: 16px; color: #333; margin-top: 0;">Hi <strong>${user.name}</strong>,</p>
              <p style="font-size: 15px; color: #555; line-height: 1.6;">
                Thank you for your booking! Your payment was successful and your booking is currently <strong>PENDING APPROVAL</strong>. Below is your official invoice.
              </p>

              <!-- Invoice Details Box -->
              <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 30px 0;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Invoice #</td>
                    <td style="padding: 8px 0; color: #111827; font-size: 14px; text-align: right; font-weight: 600;">INV-${shortId}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Date</td>
                    <td style="padding: 8px 0; color: #111827; font-size: 14px; text-align: right; font-weight: 600;">${bookingDate}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Event</td>
                    <td style="padding: 8px 0; color: #111827; font-size: 14px; text-align: right; font-weight: 600;">${event.title}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Event Date</td>
                    <td style="padding: 8px 0; color: #111827; font-size: 14px; text-align: right; font-weight: 600;">${formattedDate}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Location</td>
                    <td style="padding: 8px 0; color: #111827; font-size: 14px; text-align: right; font-weight: 600;">${event.location}</td>
                  </tr>
                  <tr><td colspan="2"><hr style="border: 0; border-top: 1px dashed #d1d5db; margin: 15px 0;"></td></tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Seats Booked</td>
                    <td style="padding: 8px 0; color: #111827; font-size: 14px; text-align: right; font-weight: 600;">${seats}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Price per Seat</td>
                    <td style="padding: 8px 0; color: #111827; font-size: 14px; text-align: right; font-weight: 600;">₹${event.price.toLocaleString("en-IN")}</td>
                  </tr>
                  <tr><td colspan="2"><hr style="border: 0; border-top: 1px solid #d1d5db; margin: 15px 0;"></td></tr>
                  <tr>
                    <td style="padding: 8px 0; color: #111827; font-size: 18px; font-weight: bold;">Total Amount</td>
                    <td style="padding: 8px 0; color: #6366f1; font-size: 20px; text-align: right; font-weight: bold;">₹${totalAmount.toLocaleString("en-IN")}</td>
                  </tr>
                </table>
              </div>

              <p style="font-size: 14px; color: #666; text-align: center; margin-top: 30px;">
                You can track your booking status in your User Dashboard.
              </p>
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
      console.error("Failed to send invoice email behind the scenes:", err);
    });

  } catch (error) {
    console.error("Error generating invoice email:", error);
  }
};
