const { getAllUtilisateurs } = require('../models/utilisateursModel');

async function handleGetUsersAll(req, res, next) {
  try {
    const utilisateurs = await getAllUtilisateurs();
    res.json(utilisateurs);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  handleGetUsersAll,
};


