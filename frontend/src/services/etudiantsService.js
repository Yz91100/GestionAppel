import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}` };
};

// Récupérer tous les étudiants
export const getAllEtudiants = async () => {
  try {
    const { data } = await axios.get(`${API_URL}/etudiants`, {
      headers: getAuthHeader()
    });
    return data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des étudiants');
  }
};

// Récupérer un étudiant par ID
export const getEtudiant = async (id) => {
  try {
    const { data } = await axios.get(`${API_URL}/etudiants/${id}`, {
      headers: getAuthHeader()
    });
    return data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Étudiant non trouvé');
  }
};
