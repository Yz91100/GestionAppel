import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import BackButton from "../components/BackButton";

export default function RecapAppel() {
  const location = useLocation();
  const navigate = useNavigate();
  useNavigationHistory();
  const { idAppel } = useParams();

  const etudiants = location.state?.etudiants || [];

  if (etudiants.length === 0) {
    return (
      <p className="text-center mt-10 text-gray-500 text-lg">
        Aucun appel trouvé.
      </p>
    );
  }

  const presents = etudiants.filter(e => e.presence === "present" || e.presence === "P");
  const retards = etudiants.filter(e => e.presence === "retard" || e.presence === "R");
  const absents = etudiants.filter(e => e.presence === "absent" || e.presence === "A");

  const renderEtudiantCard = (e) => (
    <li key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm flex items-center gap-3">
      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600">
        {e.prenom?.[0]}{e.nom?.[0]}
      </div>
      <div>
        <span className="font-medium">{e.prenom} {e.nom}</span>
        {(e.presence === "retard" || e.presence === "R") && e.minutes_retard && (
          <span className="ml-2 text-blue-700 font-semibold">({e.minutes_retard} min)</span>
        )}
      </div>
    </li>
  );

  async function handleValider() {
    try {
      const token = localStorage.getItem("token");

      const presencesBD = etudiants.map(e => ({
        id_etudiant: e.id_etudiant,
        presence: e.presence,
        minutes_retard: (e.presence === "retard" || e.presence === "R") ? (e.minutes_retard || null) : null
      }));

      const res = await fetch(`http://localhost:3000/api/appel/${idAppel}/valider`, {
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-green-50 bg-opacity-50 p-6 rounded-xl shadow border border-green-300">
          <h2 className="text-xl font-semibold text-green-800 mb-4 border-b-2 border-green-400 pb-2">
            ✔ Présents ({presents.length})
          </h2>
          <ul className="space-y-2">
            {presents.map(renderEtudiantCard)}
          </ul>
        </div>

        <div className="bg-blue-50 bg-opacity-50 p-6 rounded-xl shadow border border-blue-300">
          <h2 className="text-xl font-semibold text-blue-800 mb-4 border-b-2 border-blue-400 pb-2">
            ⏱ Retards ({retards.length})
          </h2>
          <ul className="space-y-2">
            {retards.map(renderEtudiantCard)}
          </ul>
        </div>

        <div className="bg-red-50 bg-opacity-50 p-6 rounded-xl shadow border border-red-300">
          <h2 className="text-xl font-semibold text-red-800 mb-4 border-b-2 border-red-400 pb-2">
            ❌ Absents ({absents.length})
          </h2>
          <ul className="space-y-2">
            {absents.map(renderEtudiantCard)}
          </ul>
        </div>

      </div>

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