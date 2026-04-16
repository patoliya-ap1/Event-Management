import { Request, Response } from "express";
import nodemailer from "nodemailer";
import { success } from "../../utils/apiResponse";
import { AppError } from "../../utils/AppError";
import { asyncHandler } from "../../utils/asyncHandler";

export const sendContactMessage = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    throw new AppError("All fields (name, email, message) are required", 400, "MISSING_FIELDS");
  }

  // Create transporter
  const transporter = nodemailer.createTransport({
    // If you are using Gmail, the service is "gmail"
    // otherwise you can configure host, port, etc.
    service: "gmail", 
    auth: {
      user: process.env.NODEMAILER_USER,
      pass: process.env.NODEMAILER_PASS,
    },
  });

  // Setup email data
  const mailOptions = {
    from: process.env.NODEMAILER_USER, // sender address
    to: process.env.NODEMAILER_USER, // sending to self (admin)
    subject: `New Contact Form Message from ${name}`,
    html: `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-w-6xl; margin: 0 auto; background-color: #f9fafb; padding: 40px 20px;">
        <div style="background-color: #ffffff; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05); border-top: 4px solid #6366f1;">
          <h2 style="color: #1f2937; font-size: 24px; font-weight: 700; margin-top: 0; margin-bottom: 24px; border-bottom: 2px solid #f3f4f6; padding-bottom: 16px;">
            New Contact Form Submission
          </h2>
          
          <div style="margin-bottom: 24px;">
            <p style="margin: 0 0 12px 0; font-size: 15px; color: #4b5563;">
              <strong style="color: #111827; display: inline-block; width: 80px;">Name:</strong> ${name}
            </p>
            <p style="margin: 0 0 12px 0; font-size: 15px; color: #4b5563;">
              <strong style="color: #111827; display: inline-block; width: 80px;">Email:</strong> 
              <a href="mailto:${email}" style="color: #6366f1; text-decoration: none;">${email}</a>
            </p>
          </div>
          
          <div style="background-color: #f9fafb; border-radius: 8px; padding: 20px; border: 1px solid #e5e7eb;">
            <h3 style="color: #374151; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 0; margin-bottom: 12px;">Message</h3>
            <p style="color: #1f2937; font-size: 16px; line-height: 1.6; margin: 0; white-space: pre-wrap;">${message}</p>
          </div>
          
          <div style="margin-top: 32px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center;">
            <p style="color: #9ca3af; font-size: 13px; margin: 0;">
              This email was automatically generated from the EventHub Contact Form.
            </p>
          </div>
        </div>
      </div>
    `,
  };

  // Send mail
  try {
    await transporter.sendMail(mailOptions);
    return res.status(200).json(success(null, "Message sent successfully"));
  } catch (error: any) {
    console.error("Nodemailer error:", error);
    throw new AppError("Failed to send message: " + (error.message || "Unknown error"), 500, "EMAIL_SEND_FAILED");
  }
});
