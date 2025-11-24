import { useLocation, useNavigate } from 'react-router-dom';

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

  // Filtrer les étudiants par statut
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
          alt={`${etudiant.nom} ${etudiant.prenom}`}
          className="w-12 h-12 rounded-full object-cover"
        />
      ) : (
        <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
          <span className="text-gray-600 font-bold text-lg">
            {etudiant.nom?.[0]}{etudiant.prenom?.[0]}
          </span>
        </div>
      )}
      <div className="flex-1">
        <p className="font-semibold text-gray-800">
          {etudiant.nom} {etudiant.prenom}
          {etudiant.presence === "retard" && etudiant.minutes_retard && (
            <span className="text-blue-700 ml-2 font-bold">
              ({etudiant.minutes_retard} min)
            </span>
          )}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
        >
          ← Retour
        </button>

        <div className="bg-white p-6 rounded-lg shadow">
          <h1 className="text-2xl font-bold mb-4">{appel.nom_cours}</h1>
          <div className="space-y-2 text-gray-700">
            <p><strong>Groupe:</strong> {appel.nom_groupe}</p>
            <p><strong>Date:</strong> {new Date(appel.date_cours).toLocaleDateString('fr-FR')}</p>
            <p><strong>Horaire:</strong> {appel.heure_debut} - {appel.heure_fin}</p>
            <p><strong>Salle:</strong> {appel.id_salle}</p>
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-100 p-4 rounded shadow">
            <h3 className="font-bold text-green-800">Présents</h3>
            <p className="text-3xl font-bold text-green-600">{presents.length}</p>
          </div>
          <div className="bg-blue-100 p-4 rounded shadow">
            <h3 className="font-bold text-blue-800">Retards</h3>
            <p className="text-3xl font-bold text-blue-600">{retards.length}</p>
          </div>
          <div className="bg-red-100 p-4 rounded shadow">
            <h3 className="font-bold text-red-800">Absents</h3>
            <p className="text-3xl font-bold text-red-600">{absents.length}</p>
          </div>
        </div>

        {/* Colonnes avec fond transparent */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* PRÉSENTS */}
          <div className="bg-green-50 bg-opacity-30 p-6 rounded-lg shadow border border-green-300">
            <h2 className="text-xl font-bold text-green-800 mb-4 text-center border-b-2 border-green-400 pb-2">
              ✅ Présents ({presents.length})
            </h2>
            <div className="space-y-3">
              {presents.length === 0 ? (
                <p className="text-gray-500 text-center italic">Aucun étudiant présent</p>
              ) : (
                presents.map(renderEtudiant)
              )}
            </div>
          </div>

          {/* RETARDS */}
          <div className="bg-blue-50 bg-opacity-30 p-6 rounded-lg shadow border border-blue-300">
            <h2 className="text-xl font-bold text-blue-800 mb-4 text-center border-b-2 border-blue-400 pb-2">
              ⏰ Retards ({retards.length})
            </h2>
            <div className="space-y-3">
              {retards.length === 0 ? (
                <p className="text-gray-500 text-center italic">Aucun retard</p>
              ) : (
                retards.map(renderEtudiant)
              )}
            </div>
          </div>

          {/* ABSENTS */}
          <div className="bg-red-50 bg-opacity-30 p-6 rounded-lg shadow border border-red-300">
            <h2 className="text-xl font-bold text-red-800 mb-4 text-center border-b-2 border-red-400 pb-2">
              ❌ Absents ({absents.length})
            </h2>
            <div className="space-y-3">
              {absents.length === 0 ? (
                <p className="text-gray-500 text-center italic">Aucun absent</p>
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