import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';
import axios from "axios";
import { useNavigationHistory } from '../hooks/useNavigationHistory';
import BackButton from '../components/BackButton';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function ChangerMotDePasse() {
  const navigate = useNavigate();
  useNavigationHistory();
  const [ancien, setAncien] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [success, setSuccess] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  const tryPostWithFallback = async (payload, token) => {
    // Première tentative : /auth/change-password
    try {
      return await axios.post(
        `${API_BASE}/auth/change-password`,
        payload,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            "Content-Type": "application/json",
          },
        }
      );
    } catch (err) {
      // si 404, tenter /change-password (possible montage différent côté serveur)
      if (err.response && err.response.status === 404) {
        return await axios.post(
          `${API_BASE}/change-password`,
          payload,
          {
            headers: {
              Authorization: token ? `Bearer ${token}` : "",
              "Content-Type": "application/json",
            },
          }
        );
      }
      throw err;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!ancien || !nouveau || !confirmation) {
      return setError("Tous les champs sont obligatoires");
    }

    if (nouveau !== confirmation) {
      return setError("Le nouveau mot de passe ne correspond pas à la confirmation");
    }

    if (!token) {
      return setError("Utilisateur non authentifié.");
    }

    try {
      const res = await tryPostWithFallback(
        { ancien_mdp: ancien, nouveau_mdp: nouveau },
        token
      );

      setMessage(res.data?.message || "Mot de passe modifié avec succès !");
      setAncien("");
      setNouveau("");
      setConfirmation("");
      setSuccess(true);
    } catch (err) {
      console.error("ChangerMotDePasse error:", err?.response || err);
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.status === 404) {
        setError("Route non trouvée sur le serveur (404). Vérifiez le backend.");
      } else {
        setError("Erreur lors de la modification");
      }
    }
  };

  const fallbackPath = user?.role === 'enseignant' ? '/enseignant' : user?.role === 'scolarite' ? '/scolarite' : '/login';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6">
          <BackButton className="w-full justify-center" fallbackPath={fallbackPath} />
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">

          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Changer mon mot de passe
            </h1>
            <p className="text-gray-500 text-sm">
              Mettez à jour votre mot de passe
            </p>
          </div>

          {/* FORMULAIRE → affiché seulement si success = false */}
          {!success && (
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Ancien */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ancien mot de passe
                </label>
                <input
                  type="password"
                  value={ancien}
                  onChange={(e) => setAncien(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="••••••••"
                />
              </div>

              {/* Nouveau */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nouveau mot de passe
                </label>
                <input
                  type="password"
                  value={nouveau}
                  onChange={(e) => setNouveau(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="••••••••"
                />
              </div>

              {/* Confirmation */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirmer le nouveau mot de passe
                </label>
                <input
                  type="password"
                  value={confirmation}
                  onChange={(e) => setConfirmation(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="••••••••"
                />
              </div>

              {/* Erreur */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {/* Succès */}
              {message && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
              >
                Modifier
              </button>
            </form>
          )}

          {/* Si success = true → message seul */}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-center text-sm font-medium">
              Mot de passe modifié avec succès !
            </div>
          )}

        </div>

        <div className="text-center mt-6 text-sm text-gray-600">
          <p>Application de gestion d'appel - TSE 2025</p>
        </div>
      </div>
    </div>
  );
}
