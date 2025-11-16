import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const login = async (login, password) => {
  try {
    const response = await axios.post(`${API_URL}/login`, {
      login: login,
      mdp: password
    });
    
    if (response.data.ok && response.data.token) {
      // Stocker le token et les infos utilisateur
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      return response.data;
    }
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.error || 'Erreur de connexion');
    }
    throw new Error('Impossible de contacter le serveur');
  }
};

export const requestPasswordReset = async (email) => {
  try {
    const response = await axios.post(`${API_URL}/forgot-password`, {
      email: email
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Erreur lors de la demande');
    }
    throw new Error('Impossible de contacter le serveur');
  }
};

export const resetPassword = async (token, newPassword) => {
  try {
    const response = await axios.post(`${API_URL}/reset-password`, {
      token: token,
      newPassword: newPassword
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Erreur lors de la réinitialisation');
    }
    throw new Error('Impossible de contacter le serveur');
  }
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};