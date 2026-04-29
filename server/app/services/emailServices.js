const transporter = require("../config/emailConfig");

const sendEmailService = {
    sendVerificationEmail: async (email, token) => {
        try {
            const verifyURL = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

            return await transporter.sendMail({
                from: `"App Support" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: "Verify Your Account",
                html: `
                  <div style="max-width: 600px; margin: 0 auto; text-align:center; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; border: 1px solid #e0e0e0; border-radius: 10px;">
                    <h1 style="color: #333; font-size: 28px;">Welcome to the App!</h1>
                    <p style="color: #555; font-size: 18px; line-height: 1.6;">
                        You're almost there! Click the large button below to verify your email and activate your account.
                    </p>
                    
                    <div style="margin: 40px 0;">
                        <a href="${verifyURL}" 
                           style="background-color: #28a745; 
                                  color: #ffffff; 
                                  padding: 18px 45px; 
                                  font-size: 20px; 
                                  font-weight: bold; 
                                  text-decoration: none; 
                                  border-radius: 8px; 
                                  display: inline-block;
                                  box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                           VERIFY MY EMAIL NOW
                        </a>
                    </div>

                    <p style="font-size: 14px; color: #888;">
                        This link will expire in 24 hours.
                    </p>
                    <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="font-size: 12px; color: #aaa;">
                        If the button above doesn't work, copy and paste this link into your browser:<br>
                        <a href="${verifyURL}" style="color: #28a745;">${verifyURL}</a>
                    </p>
                  </div>
                `
            });
        } catch (err) {
            console.error("Verification Email Error:", err);
            throw new Error("Failed to send verification email");
        }
    },

    sendLoginEmail: async (email) => {
        try {
            const loginURL = `${process.env.FRONTEND_URL}/login`;

            return await transporter.sendMail({
                from: `"App Support" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: "Account Verified! 🎉",
                html: `
                  <div style="max-width: 600px; margin: 0 auto; text-align:center; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; border: 1px solid #e0e0e0; border-radius: 10px;">
                    <h1 style="color: #007bff; font-size: 28px;">You're Verified!</h1>
                    <p style="color: #555; font-size: 18px; line-height: 1.6;">
                        Great news! Your account is now fully active. Click below to sign in and start exploring.
                    </p>
                    
                    <div style="margin: 40px 0;">
                        <a href="${loginURL}" 
                           style="background-color: #007bff; 
                                  color: #ffffff; 
                                  padding: 18px 45px; 
                                  font-size: 20px; 
                                  font-weight: bold; 
                                  text-decoration: none; 
                                  border-radius: 8px; 
                                  display: inline-block;
                                  box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                           LOG IN TO DASHBOARD
                        </a>
                    </div>
                  </div>
                `
            });
        } catch (err) {
            console.error("Login Email Error:", err);
            throw new Error("Failed to send login email");
        }
    }
};

module.exports = sendEmailService;