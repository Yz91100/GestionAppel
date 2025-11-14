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
  const { data } = await axios.get(`${API_URL}/scolarite/cours`, {
    headers: getAuthHeader()
  });
  return data.data;
};