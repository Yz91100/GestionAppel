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
