const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

/**
 * Send email utility
 * @param {Object} options - Email options
 * @param {String} options.to - Recipient email
 * @param {String} options.subject - Email subject
 * @param {String} options.text - Plain text body
 * @param {String} options.html - HTML body
 * @returns {Promise}
 */
exports.sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: `Job Portal <${process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Email sending failed:', error);
    throw new Error('Email could not be sent');
  }
};

/**
 * Send welcome email to new users
 * @param {Object} user - User object
 * @returns {Promise}
 */
exports.sendWelcomeEmail = async (user) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        .container { max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; }
        .header { background-color: #4f46e5; color: white; padding: 20px; text-align: center; }
        .content { padding: 30px; background-color: #f9fafb; }
        .footer { background-color: #f3f4f6; padding: 20px; text-align: center; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to Job Portal!</h1>
        </div>
        <div class="content">
          <h2>Hello ${user.name},</h2>
          <p>Thank you for registering with Job Portal. Your account has been successfully created.</p>
          <p>You can now:</p>
          <ul>
            <li>Browse and apply for jobs</li>
            <li>Upload your resume</li>
            <li>Update your profile</li>
            <li>Track your applications</li>
          </ul>
          <p>If you have any questions, please contact our support team.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Job Portal. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return this.sendEmail({
    to: user.email,
    subject: 'Welcome to Job Portal!',
    text: `Welcome ${user.name}, Thank you for registering with Job Portal.`,
    html
  });
};

/**
 * Send job application confirmation email
 * @param {Object} application - Application object
 * @param {Object} job - Job object
 * @returns {Promise}
 */
exports.sendApplicationConfirmation = async (application, job) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        .container { max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; }
        .header { background-color: #10b981; color: white; padding: 20px; text-align: center; }
        .content { padding: 30px; background-color: #f9fafb; }
        .job-details { background-color: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Application Submitted Successfully!</h1>
        </div>
        <div class="content">
          <h2>Your application has been received</h2>
          <p>Thank you for applying for the position. Here are the details:</p>
          
          <div class="job-details">
            <h3>${job.title}</h3>
            <p><strong>Company:</strong> ${job.company}</p>
            <p><strong>Location:</strong> ${job.location}</p>
            <p><strong>Applied Date:</strong> ${new Date(application.appliedDate).toLocaleDateString()}</p>
            <p><strong>Application ID:</strong> ${application._id}</p>
          </div>
          
          <p>We will review your application and contact you if you're shortlisted for the next round.</p>
          <p>You can track your application status from your dashboard.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return this.sendEmail({
    to: application.user.email,
    subject: `Application Submitted: ${job.title}`,
    text: `Your application for ${job.title} at ${job.company} has been submitted successfully.`,
    html
  });
};

/**
 * Send password reset email
 * @param {Object} user - User object
 * @param {String} resetToken - Password reset token
 * @returns {Promise}
 */
exports.sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        .container { max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; }
        .header { background-color: #ef4444; color: white; padding: 20px; text-align: center; }
        .content { padding: 30px; background-color: #f9fafb; }
        .button { background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Password Reset Request</h1>
        </div>
        <div class="content">
          <h2>Hello ${user.name},</h2>
          <p>You requested to reset your password. Click the button below to reset it:</p>
          <p style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" class="button">Reset Password</a>
          </p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return this.sendEmail({
    to: user.email,
    subject: 'Password Reset Request',
    text: `Click this link to reset your password: ${resetUrl}`,
    html
  });
};

/**
 * Send job alert email
 * @param {Object} user - User object
 * @param {Array} jobs - Array of job objects
 * @returns {Promise}
 */
exports.sendJobAlert = async (user, jobs) => {
  const jobList = jobs.map(job => `
    <div style="background-color: white; padding: 15px; margin-bottom: 15px; border-left: 4px solid #4f46e5;">
      <h3 style="margin-top: 0;">${job.title}</h3>
      <p><strong>Company:</strong> ${job.company}</p>
      <p><strong>Location:</strong> ${job.location}</p>
      <p><strong>Type:</strong> ${job.type}</p>
      <a href="${process.env.CLIENT_URL}/jobs/${job._id}" style="color: #4f46e5;">View Job Details</a>
    </div>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        .container { max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; }
        .header { background-color: #f59e0b; color: white; padding: 20px; text-align: center; }
        .content { padding: 30px; background-color: #f9fafb; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>New Job Opportunities!</h1>
        </div>
        <div class="content">
          <h2>Hello ${user.name},</h2>
          <p>We found ${jobs.length} new jobs that match your preferences:</p>
          ${jobList}
          <p>Happy job hunting!</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return this.sendEmail({
    to: user.email,
    subject: `New Job Alerts: ${jobs.length} matching jobs found`,
    text: `We found ${jobs.length} new jobs that match your preferences. Check them out!`,
    html
  });
};

/**
 * Send admin notification email
 * @param {Object} data - Notification data
 * @returns {Promise}
 */
exports.sendAdminNotification = async (data) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        .container { max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; }
        .header { background-color: #8b5cf6; color: white; padding: 20px; text-align: center; }
        .content { padding: 30px; background-color: #f9fafb; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Admin Notification</h1>
        </div>
        <div class="content">
          <h2>${data.title}</h2>
          <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Details:</strong> ${data.message}</p>
          ${data.details ? `<pre style="background-color: #f3f4f6; padding: 15px; border-radius: 5px;">${JSON.stringify(data.details, null, 2)}</pre>` : ''}
        </div>
      </div>
    </body>
    </html>
  `;

  return this.sendEmail({
    to: process.env.ADMIN_EMAIL,
    subject: `Admin Notification: ${data.title}`,
    text: data.message,
    html
  });
};