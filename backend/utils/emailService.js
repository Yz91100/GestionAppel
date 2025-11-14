// Service d'email simplifié
exports.sendResetEmail = async (email, resetToken) => {
  try {
    const resetUrl = `http://localhost:5173/reset-password?token=${resetToken}`;
    
    console.log('=== EMAIL DE RÉINITIALISATION ===');
    console.log(`Destinataire: ${email}`);
    console.log(`URL de réinitialisation: ${resetUrl}`);
    console.log('=================================');
    
    // En développement, on logge juste l'URL
    // En production, vous pouvez intégrer nodemailer, SendGrid, etc.
    
    return true;
  } catch (error) {
    console.error('Erreur envoi email:', error);
    throw error;
  }
};