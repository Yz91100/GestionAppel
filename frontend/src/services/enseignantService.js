import axios from 'axios';
import { API_URL, buildAuthHeaders } from './api';
const getAuthHeader = () => buildAuthHeaders();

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
  const { data } = await axios.get(`${API_URL}/enseignants/${id}/cours-appels`, {
    headers: getAuthHeader()
  });
  return data.data;
}