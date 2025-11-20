import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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

// US1 & US2 - Récupérer les étudiants d'un cours pour la prise d'appel
export const getEtudiantsByCours = async (idCours) => {
  try {
    const { data } = await axios.get(`${API_URL}/appel/cours/${idCours}/etudiants`, {
      headers: getAuthHeader()
    });
    return data.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des étudiants');
  }
};

// US1 & US2 - Créer un nouvel appel avec presences
export const createAppel = async (idCours, presences) => {
  try {
    const { data } = await axios.post(`${API_URL}/appel/cours/${idCours}/create`, {
      presences
    }, {
      headers: getAuthHeader()
    });
    return data.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || 'Erreur lors de la création de l\'appel');
  }
};
