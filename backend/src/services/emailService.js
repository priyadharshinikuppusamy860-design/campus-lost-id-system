const sgMail = require('@sendgrid/mail');

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

/**
 * Sends automated match alert email to student and reporter
 */
async function sendMatchNotification(lostReport, foundReport, match) {
  const studentEmail = lostReport.email || 'student@campus.edu';
  const reporterEmail = foundReport.reporterContact || 'reporter@campus.edu';

  const subject = `[Campus Lost-ID Alert] Potential Match Found for ID #${lostReport.rollNumber}!`;
  
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #2563eb; margin-top: 0;">Campus Lost-ID Match Notification</h2>
      <p>Hello <strong>${lostReport.name}</strong>,</p>
      <p>Great news! A found ID card matching your lost report (Roll No: <strong>${lostReport.rollNumber}</strong>) has been reported on campus.</p>

      <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #1e293b;">Match Details</h3>
        <p><strong>Confidence Score:</strong> <span style="color: #16a34a; font-weight: bold;">${match.confidenceScore}%</span></p>
        <p><strong>Matched Signals:</strong> ${match.matchedKeywords ? match.matchedKeywords.join(', ') : 'Details Match'}</p>
        <p><strong>Location Found:</strong> ${foundReport.locationFound || 'Campus Grounds'}</p>
        <p><strong>Found Date:</strong> ${foundReport.dateFound || new Date().toLocaleDateString()}</p>
      </div>

      <p>Please log in to your <strong>Campus Lost-ID Student Portal</strong> to view full details and claim your ID card or request verification.</p>
      
      <div style="text-align: center; margin: 25px 0;">
        <a href="http://localhost:3000/dashboard/student" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">View Student Dashboard</a>
      </div>

      <hr style="border: none; border-top: 1px solid #e2e8f0; margin-top: 30px;" />
      <p style="font-size: 12px; color: #64748b; text-align: center;">Campus Lost-ID Automated Security Notification</p>
    </div>
  `;

  if (process.env.SENDGRID_API_KEY) {
    try {
      await sgMail.send({
        to: studentEmail,
        from: process.env.SENDGRID_FROM_EMAIL || 'no-reply@campus.edu',
        subject,
        html: htmlContent
      });
      console.log(`[SendGrid] Email sent successfully to ${studentEmail}`);
    } catch (err) {
      console.error('[SendGrid Error]:', err.message);
    }
  } else {
    console.log(`\n======================================================`);
    console.log(`[EMAIL NOTIFICATION MOCK - SENDGRID INACTIVE]`);
    console.log(`TO: ${studentEmail}`);
    console.log(`SUBJECT: ${subject}`);
    console.log(`CONFIDENCE SCORE: ${match.confidenceScore}%`);
    console.log(`MATCHED SIGNALS: ${match.matchedKeywords ? match.matchedKeywords.join(', ') : 'None'}`);
    console.log(`======================================================\n`);
  }
}

module.exports = { sendMatchNotification };
