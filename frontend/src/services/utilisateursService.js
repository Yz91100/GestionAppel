import axios from 'axios';
import { API_URL, buildAuthHeaders } from './api';

const getAuthHeader = () => buildAuthHeaders();

// Récupérer tous les utilisateurs
export const getAllUtilisateurs = async () => {
  try {
    const { data } = await axios.get(`${API_URL}/getUsersAll`, {
      headers: getAuthHeader()
    });
    console.log('📥 Réponse API:', data);
    return data.data || data;
  } catch (error) {
    console.error('❌ Erreur complète:', error);
    throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des utilisateurs');
  }
};

// Ajouter un nouvel utilisateur
export const addUtilisateur = async (utilisateur) => {
  try {
    const { data } = await axios.post(`${API_URL}/utilisateurs`, utilisateur, {
      headers: getAuthHeader()
    });
    return data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Erreur lors de l\'ajout de l\'utilisateur');
  }
};

// Supprimer un utilisateur
export const deleteUtilisateur = async (id) => {
  try {
    const { data } = await axios.delete(`${API_URL}/utilisateurs/${id}`, {
      headers: getAuthHeader()
    });
    return data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Erreur lors de la suppression de l\'utilisateur');
  }
};




// Changer de mot de passe

export const changePassword = async (currentPassword, newPassword) => {
  try {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));
    
    const response = await axios.post(
      `${API_URL}/change-password`,
      {
        userId: user.id_utilisateur,    
        currentPassword,                
        newPassword                     
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;

  } catch (error) {
    throw new Error(error.response?.data?.message || "Erreur lors du changement du mot de passe");
  }
};
