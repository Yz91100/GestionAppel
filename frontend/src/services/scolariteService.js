import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}` };
};

// US30
export const getAbsentsByCours = async (idCours) => {
  const { data } = await axios.get(`${API_URL}/scolarite/cours/${idCours}/absents`, {
    headers: getAuthHeader()
  });
  return data.data;
};

// US31
export const getAbsencesWeek = async (filters) => {
  const { data } = await axios.get(`${API_URL}/scolarite/absences/week`, {
    params: filters,
    headers: getAuthHeader()
  });
  return data.data;
};

// US33
export const getHistoriqueEtudiant = async (idEtudiant) => {
  const { data } = await axios.get(`${API_URL}/scolarite/etudiant/${idEtudiant}/historique`, {
    headers: getAuthHeader()
  });
  return data.data;
};

// US34
export const getAbsencesFiltered = async (filters) => {
  const { data } = await axios.get(`${API_URL}/scolarite/absences`, {
    params: filters,
    headers: getAuthHeader()
  });
  return data.data;
};

// US34 - Absences filtrées par période et justification
export const getAbsencesFilteredByPeriod = async (period, justified = null) => {
  const now = new Date();
  let dateDebut, dateFin;
  
  switch(period) {
    case 'day':
      dateDebut = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      dateFin = new Date(dateDebut.getTime() + 24 * 60 * 60 * 1000);
      break;
    case 'week':
      const dayOfWeek = now.getDay();
      dateDebut = new Date(now.getTime() - dayOfWeek * 24 * 60 * 60 * 1000);
      dateFin = new Date(dateDebut.getTime() + 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      dateDebut = new Date(now.getFullYear(), now.getMonth(), 1);
      dateFin = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      break;
    case 'year':
      dateDebut = new Date(now.getFullYear(), 0, 1);
      dateFin = new Date(now.getFullYear() + 1, 0, 1);
      break;
    default:
      return [];
  }
  
  const filters = {
    dateDebut: dateDebut.toISOString().split('T')[0],
    dateFin: dateFin.toISOString().split('T')[0]
  };
  
  return getAbsencesFiltered(filters);
};

// US33
export const searchEtudiants = async (searchTerm) => {
  const { data } = await axios.get(`${API_URL}/scolarite/etudiants/search`, {
    params: { q: searchTerm },
    headers: getAuthHeader()
  });
  return data.data;
};

// US35
export const getAppelDetails = async (idAppel) => {
  const { data } = await axios.get(`${API_URL}/scolarite/appel/${idAppel}`, {
    headers: getAuthHeader()
  });
  return data.data;
};

// US35
export const updateAppel = async (idAppel, presences) => {
  const { data } = await axios.put(`${API_URL}/scolarite/appel/${idAppel}`, 
    { presences },
    { headers: getAuthHeader() }
  );
  return data;
};

// Listes pour filtres
export const getGroupes = async () => {
  const { data } = await axios.get(`${API_URL}/scolarite/groupes`, {
    headers: getAuthHeader()
  });
  return data.data;
};

export const getEnseignants = async () => {
  const { data } = await axios.get(`${API_URL}/scolarite/enseignants`, {
    headers: getAuthHeader()
  });
  return data.data;
};

export const getCours = async () => {
  try {
    console.log('📚 Appel API GET /scolarite/cours...');
    const { data } = await axios.get(`${API_URL}/scolarite/cours`, {
      headers: getAuthHeader()
    });
    console.log('✅ Réponse getCours:', data.data);
    return data.data;
  } catch (error) {
    console.error('❌ Erreur getCours:', error.message);
    throw error;
  }
};
