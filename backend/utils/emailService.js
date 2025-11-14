const nodemailer = require('nodemailer');

// Créer un transporter Nodemailer pour Gmail
let transporter = null;

const initializeMailer = () => {
  if (!transporter) {
    const emailUser = process.env.EMAIL_FROM;
    const emailPassword = process.env.EMAIL_PASSWORD;
    
    console.log('🔍 Tentative d\'initialisation de Nodemailer...');
    console.log('📝 Email défini?', !!emailUser);
    console.log('📝 Mot de passe défini?', !!emailPassword);
    
    if (!emailUser || !emailPassword) {
      console.error('❌ EMAIL_FROM ou EMAIL_PASSWORD non défini dans .env');
      throw new Error('Configuration email incomplète');
    }
    
    try {
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: emailUser,
          pass: emailPassword, // Utiliser un mot de passe d'application Gmail
        },
      });
      console.log('✅ Nodemailer initialisé avec succès pour Gmail');
    } catch (error) {
      console.error('❌ Erreur lors de l\'initialisation de Nodemailer:', error.message);
      throw error;
    }
  }
  return transporter;
};

exports.sendResetEmail = async (email, resetToken) => {
  try {
    console.log('📧 === DÉBUT ENVOI EMAIL ===');
    console.log('🔍 Email destinataire:', email);
    console.log('🔍 Token:', resetToken.substring(0, 10) + '...');
    
    // Initialiser le mailer si pas déjà fait
    const mailer = initializeMailer();
    
    console.log('✅ Mailer initialisé');
    console.log('🌐 EMAIL_FROM:', process.env.EMAIL_FROM);
    console.log('🌐 FRONTEND_URL:', process.env.FRONTEND_URL);
    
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

    console.log(`📧 Envoi d'email à: ${email}`);
    console.log(`🔗 Lien de reset: ${resetUrl}`);
    
    const info = await mailer.sendMail(mailOptions);
    console.log(`✅ Email envoyé avec succès à: ${email}`);
    console.log(`📨 ID de message: ${info.messageId}`);
    
    return true;
  } catch (error) {
    console.error('❌ ERREUR EMAIL COMPLÈTE:', error);
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
    throw error;
  }
};