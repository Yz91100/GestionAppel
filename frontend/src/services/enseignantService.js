import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}` };
};

export const getCoursWithAppel = async (idEnseignant) => {
  const { data } = await axios.get(`${API_URL}/enseignants/${idEnseignant}/cours-appels`, {
    headers: getAuthHeader()
  });
  return data.data;
};

export const getCoursByEnseignant = async (idEnseignant) => {
  const token = localStorage.getItem("token");
  const res = await axios.get(`${API_URL}/enseignants/${idEnseignant}/cours`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};

export const getHistoriqueAppels = async (idEnseignant) => {
  const { data } = await axios.get(`${API_URL}/enseignants/${idEnseignant}/historique-appels`, {
    headers: getAuthHeader()
  });
  return data.data;
};

export async function getCoursWithAppelByEnseignant(id) {
  const token = localStorage.getItem("token");
  const res = await fetch(`http://localhost:5000/api/enseignants/${id}/cours-appels`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const data = await res.json();
  return data.data;
}