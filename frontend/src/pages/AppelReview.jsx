import { useLocation, useNavigate } from "react-router-dom";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import BackButton from "../components/BackButton";

function AppelReview() {
  const location = useLocation();
  const navigate = useNavigate();
  useNavigationHistory();

  // On récupère l'objet envoyé depuis EnseignantHome
  const appel = location.state?.appel;

  if (!appel) {
    return (
      <p className="text-center mt-10 text-gray-500 text-lg">
        Aucun récapitulatif à afficher.
      </p>
    );
  }

  const presents = appel.etudiants.filter(e => e.presence === "present");
  const retards = appel.etudiants.filter(e => e.presence === "retard");
  const absents = appel.etudiants.filter(e => e.presence === "absent");

  const renderEtudiantCard = (e) => (
    <div key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm">
      <span className="font-medium">{e.prenom} {e.nom}</span>
      {e.presence === "retard" && e.minutes_retard && (
        <span className="ml-2 text-blue-700 font-semibold">({e.minutes_retard} min)</span>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <BackButton homeOnly={true} />
      </div>

      <h1 className="text-3xl font-bold text-center mb-10">
        Récapitulatif de l'appel (lecture seule)
      </h1>

      <div className="text-center text-gray-600 mb-6">
        Cet appel a été <strong>validé</strong>.
        Aucune modification n'est possible.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="bg-green-50 bg-opacity-50 p-6 rounded-xl shadow border border-green-300">
          <h2 className="text-xl font-semibold text-green-800 mb-4 border-b-2 border-green-400 pb-2">
            Présents ({presents.length})
          </h2>
          <div className="space-y-2">
            {presents.map(renderEtudiantCard)}
          </div>
        </div>

        <div className="bg-blue-50 bg-opacity-50 p-6 rounded-xl shadow border border-blue-300">
          <h2 className="text-xl font-semibold text-blue-800 mb-4 border-b-2 border-blue-400 pb-2">
            Retards ({retards.length})
          </h2>
          <div className="space-y-2">
            {retards.map(renderEtudiantCard)}
          </div>
        </div>

        <div className="bg-red-50 bg-opacity-50 p-6 rounded-xl shadow border border-red-300">
          <h2 className="text-xl font-semibold text-red-800 mb-4 border-b-2 border-red-400 pb-2">
            Absents ({absents.length})
          </h2>
          <div className="space-y-2">
            {absents.map(renderEtudiantCard)}
          </div>
        </div>

      </div>

    </div>
  );
}

export default AppelReview;
