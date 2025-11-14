import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}` };
};

// Récupérer tous les utilisateurs
export const getAllUtilisateurs = async () => {
  try {
    const { data } = await axios.get(`${API_URL}/getUsersAll`, {
      headers: getAuthHeader()
    });
    return data;
  } catch (error) {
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
