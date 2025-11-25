import { useLocation, useNavigate } from "react-router-dom";

function HistoriqueDetails() {
  const location = useLocation();
  const navigate = useNavigate();

  const appel = location.state?.appel;

  if (!appel) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-gray-500">Aucun détail d'appel disponible.</p>
        </div>
      </div>
    );
  }

  const presents = appel.etudiants.filter(e => e.presence === "present");
  const retards = appel.etudiants.filter(e => e.presence === "retard");
  const absents = appel.etudiants.filter(e => e.presence === "absent");

  const renderEtudiant = (etudiant) => (
    <div
      key={etudiant.id_etudiant}
      className="flex items-center gap-3 p-3 bg-white rounded-lg shadow border"
    >
      {etudiant.photo ? (
        <img
          src={etudiant.photo}
          alt={`${etudiant.prenom} ${etudiant.nom}`}
          className="w-12 h-12 rounded-full object-cover"
        />
      ) : (
        <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-white font-bold">
          {etudiant.prenom?.[0]}{etudiant.nom?.[0]}
        </div>
      )}
      <div>
        <p className="font-semibold">
          {etudiant.prenom} {etudiant.nom}
          {etudiant.presence === "retard" && etudiant.minutes_retard && (
            <span className="ml-2 text-blue-700 font-semibold">({etudiant.minutes_retard} min)</span>
          )}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <button
          onClick={() => navigate("/enseignant/historique")}
          className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
        >
          ← Retour à l'historique
        </button>

        <div className="bg-white p-6 rounded-lg shadow">
          <h1 className="text-3xl font-bold mb-4">Détails de l'appel (lecture seule)</h1>
          <div className="space-y-2 text-gray-700">
            <p><strong>Cours :</strong> {appel.nom_cours}</p>
            <p><strong>Groupe :</strong> {appel.nom_groupe}</p>
            <p><strong>Date :</strong> {new Date(appel.date_cours).toLocaleDateString('fr-FR')}</p>
            <p><strong>Horaire :</strong> {appel.heure_debut} - {appel.heure_fin}</p>
            <p><strong>Salle :</strong> {appel.id_salle}</p>
            <p><strong>Validé le :</strong> {new Date(appel.date_appel).toLocaleDateString('fr-FR')} à {new Date(appel.date_appel).toLocaleTimeString('fr-FR')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-green-50 bg-opacity-50 p-6 rounded-lg shadow border border-green-300">
            <h2 className="text-xl font-bold text-green-600 mb-4 border-b-2 border-green-400 pb-2">
              ✓ Présents ({presents.length})
            </h2>
            <div className="space-y-3">
              {presents.length === 0 ? (
                <p className="text-gray-500 text-center">Aucun</p>
              ) : (
                presents.map(renderEtudiant)
              )}
            </div>
          </div>

          <div className="bg-blue-50 bg-opacity-50 p-6 rounded-lg shadow border border-blue-300">
            <h2 className="text-xl font-bold text-blue-600 mb-4 border-b-2 border-blue-400 pb-2">
              ⏰ Retards ({retards.length})
            </h2>
            <div className="space-y-3">
              {retards.length === 0 ? (
                <p className="text-gray-500 text-center">Aucun</p>
              ) : (
                retards.map(renderEtudiant)
              )}
            </div>
          </div>

          <div className="bg-red-50 bg-opacity-50 p-6 rounded-lg shadow border border-red-300">
            <h2 className="text-xl font-bold text-red-600 mb-4 border-b-2 border-red-400 pb-2">
              ✗ Absents ({absents.length})
            </h2>
            <div className="space-y-3">
              {absents.length === 0 ? (
                <p className="text-gray-500 text-center">Aucun</p>
              ) : (
                absents.map(renderEtudiant)
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HistoriqueDetails;