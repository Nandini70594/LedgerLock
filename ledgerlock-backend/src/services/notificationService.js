const nodemailer = require('nodemailer');

class NotificationService {
    constructor() {
        // Initialize email transporter
        this.transporter = nodemailer.createTransport({
            service: 'gmail', // or your SMTP service
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });
    }

    /**
     * Send email notification
     * @param {string} to - Recipient email
     * @param {string} subject - Email subject
     * @param {string} html - Email content in HTML
     */
    async sendEmail(to, subject, html) {
        try {
            const mailOptions = {
                from: `"LedgerLock" <${process.env.EMAIL_USER}>`,
                to,
                subject,
                html
            };

            await this.transporter.sendMail(mailOptions);
            return { success: true };
        } catch (error) {
            console.error('Error sending email:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Send in-app notification
     * @param {Object} io - Socket.io instance
     * @param {string} userId - Recipient user ID
     * @param {Object} notification - Notification object
     */
    sendInAppNotification(io, userId, notification) {
        try {
            io.to(`user_${userId}`).emit('new_notification', notification);
            return { success: true };
        } catch (error) {
            console.error('Error sending in-app notification:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = new NotificationService();
