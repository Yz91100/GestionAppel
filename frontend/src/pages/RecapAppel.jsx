import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import BackButton from "../components/BackButton";
import { API_URL } from "../services/api";

export default function RecapAppel() {
  const location = useLocation();
  const navigate = useNavigate();
  useNavigationHistory();
  const { idAppel } = useParams();

  // Étudiants envoyés depuis AppelEnseignant
  const etudiants = location.state?.etudiants || [];

  if (etudiants.length === 0) {
    return (
      <p className="text-center mt-10 text-gray-500 text-lg">
        Aucun appel trouvé.
      </p>
    );
  }

  // Séparation
  const presents = etudiants.filter(e => e.presence === "present");
  const retards = etudiants.filter(e => e.presence === "retard");
  const absents = etudiants.filter(e => e.presence === "absent");

  async function handleValider() {
    try {
      const token = localStorage.getItem("token");

      // Normalisation
      const presencesBD = etudiants.map(e => ({
        id_etudiant: e.id_etudiant,
        presence: e.presence
      }));

      const res = await fetch(`${API_URL}/appel/${idAppel}/valider`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ presences: presencesBD })
      });

      const data = await res.json();

      if (!res.ok) {
        alert("Erreur : " + (data.error || "Impossible de valider"));
        return;
      }

      alert("✔ Appel validé et envoyé à la scolarité !");
      navigate("/enseignant");

    } catch (e) {
      console.error(e);
      alert("Erreur serveur.");
    }
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <BackButton />
      </div>
      <h1 className="text-3xl font-bold text-center mb-10">
        Récapitulatif de l'appel
      </h1>

      {/* Grille */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Présents */}
        <div className="bg-green-50 p-6 rounded-xl shadow border border-green-200">
          <h2 className="text-xl font-semibold text-green-800 mb-4">
            ✔ Présents ({presents.length})
          </h2>
          <ul className="space-y-2">
            {presents.map(e => (
              <li key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm">
                {e.prenom} {e.nom}
              </li>
            ))}
          </ul>
        </div>

        {/* Retards */}
        <div className="bg-blue-50 p-6 rounded-xl shadow border border-blue-200">
          <h2 className="text-xl font-semibold text-blue-800 mb-4">
            ⏱ Retards ({retards.length})
          </h2>
          <ul className="space-y-2">
            {retards.map(e => (
              <li key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm">
                {e.prenom} {e.nom}
              </li>
            ))}
          </ul>
        </div>

        {/* Absents */}
        <div className="bg-red-50 p-6 rounded-xl shadow border border-red-200">
          <h2 className="text-xl font-semibold text-red-800 mb-4">
            ❌ Absents ({absents.length})
          </h2>
          <ul className="space-y-2">
            {absents.map(e => (
              <li key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm">
                {e.prenom} {e.nom}
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* Bouton confirmer */}
      <div className="mt-10 flex justify-center">
        <button
          onClick={handleValider}
          className="bg-black text-white px-8 py-3 rounded-xl text-lg font-semibold hover:bg-gray-900 shadow-lg transition"
        >
          Confirmer l'appel
        </button>
      </div>
    </div>
  );
}