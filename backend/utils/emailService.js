const nodemailer = require('nodemailer');

// Créer un transporter Nodemailer pour Gmail
let transporter = null;

const initializeMailer = () => {
  if (!transporter) {
    const emailUser = process.env.EMAIL_FROM;
    const emailPassword = process.env.EMAIL_PASSWORD;
    
    if (!emailUser || !emailPassword) {
      console.error('❌ EMAIL_FROM ou EMAIL_PASSWORD non défini dans .env');
      throw new Error('Configuration email incomplète');
    }
    
    try {
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: emailUser,
          pass: emailPassword,
        },
      });
    } catch (error) {
      console.error('❌ Erreur lors de l\'initialisation de Nodemailer:', error.message);
      throw error;
    }
  }
  return transporter;
};

exports.sendResetEmail = async (email, resetToken) => {
  try {
    const mailer = initializeMailer();
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'Réinitialisation de votre mot de passe - DOTIONER',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #333; margin: 0;">DOTIONER</h1>
            <p style="color: #666; margin: 5px 0 0 0;">Réinitialisation de mot de passe</p>
          </div>
          
          <h2 style="color: #333;">Bonjour,</h2>
          <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
          <p>Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe :</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="display: inline-block; padding: 14px 28px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; font-size: 16px; font-weight: bold;">
              🔒 Réinitialiser mon mot de passe
            </a>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            <strong>Attention :</strong> Ce lien expirera dans 1 heure.
          </p>
          
          <p>Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet email.</p>
          
          <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
          
          <div style="text-align: center; color: #999; font-size: 12px;">
            <p>Équipe DOTIONER</p>
            <p>Si vous rencontrez des problèmes, contactez-nous à ${process.env.EMAIL_FROM}</p>
          </div>
        </div>
      `,
      text: `Réinitialisation de mot de passe DOTIONER\n\nCliquez sur ce lien pour réinitialiser votre mot de passe : ${resetUrl}\n\nCe lien expirera dans 1 heure.`
    };

    await mailer.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('❌ Erreur lors de l\'envoi de l\'email:', error.message);
    throw error;
  }
};




//Notification 20 min avant la fin du cours  


exports.sendNotificationEmail = async (email, nomCours, heureFin) => {
  try {
    const mailer = initializeMailer();

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: `⏰ Rappel : appel pour le cours "${nomCours}"`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>⏰ Rappel automatique</h2>
          <p>Bonjour,</p>
          <p>
            Votre cours <strong>${nomCours}</strong> se termine à <strong>${heureFin}</strong>.
            <br>Il reste moins de <strong>20 minutes</strong>.  
          </p>

          <p><strong>Pensez à faire l’appel !</strong></p>

          <br>
          <p style="color: #666; font-size: 12px;">
            (Message automatique du système d'appel)
          </p>
        </div>
      `,
      text: `Rappel : Votre cours "${nomCours}" se termine bientôt (${heureFin}). Pensez à faire l'appel !`
    };

    await mailer.sendMail(mailOptions);
    console.log("📧 Email de rappel envoyé à :", email);
    return true;

  } catch (error) {
    console.error("❌ Erreur envoi mail notification:", error.message);
    throw error;
  }
};