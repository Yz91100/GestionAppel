import { useLocation, useNavigate } from "react-router-dom";

export default function RecapAppel() {
  const location = useLocation();
  const navigate = useNavigate();
  const etudiants = location.state?.etudiants || [];

  if (etudiants.length === 0) {
    return (
      <p className="text-center mt-10 text-gray-500 text-lg">
        Aucun appel trouvé.
      </p>
    );
  }

  // Séparation par statut
  const presents = etudiants.filter(e => e.presence === "present");
  const retards = etudiants.filter(e => e.presence === "retard");
  const absents = etudiants.filter(e => e.presence === "absent");

  return (
    <div className="max-w-7xl mx-auto p-6">

      <h1 className="text-3xl font-bold text-center mb-10">
        Récapitulatif de l'appel
      </h1>

      {/* Grille 3 colonnes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Présents */}
        <div className="bg-green-50 p-6 rounded-xl shadow border border-green-200">
          <h2 className="text-xl font-semibold text-green-800 mb-4">
            ✔ Présents 
            <span className="ml-2 text-sm bg-green-200 text-green-800 px-2 py-1 rounded-full">
              {presents.length}
            </span>
          </h2>

          <ul className="space-y-2">
            {presents.map((e) => (
              <li key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm">
                {e.prenom} {e.nom}
              </li>
            ))}
          </ul>
        </div>

        {/* Retardataires */}
        <div className="bg-blue-50 p-6 rounded-xl shadow border border-blue-200">
          <h2 className="text-xl font-semibold text-blue-800 mb-4">
            ⏱ Retardataires 
            <span className="ml-2 text-sm bg-blue-200 text-blue-800 px-2 py-1 rounded-full">
              {retards.length}
            </span>
          </h2>

          <ul className="space-y-2">
            {retards.map((e) => (
              <li key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm">
                {e.prenom} {e.nom}
              </li>
            ))}
          </ul>
        </div>

        {/* Absents */}
        <div className="bg-red-50 p-6 rounded-xl shadow border border-red-200">
          <h2 className="text-xl font-semibold text-red-800 mb-4">
            ❌ Absents 
            <span className="ml-2 text-sm bg-red-200 text-red-800 px-2 py-1 rounded-full">
              {absents.length}
            </span>
          </h2>

          <ul className="space-y-2">
            {absents.map((e) => (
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
          onClick={() => alert("Appel confirmé ! (future envoi scolarité)")}
          className="bg-black text-white px-8 py-3 rounded-xl text-lg font-semibold hover:bg-gray-900 shadow-lg transition"
        >
          Confirmer l'appel
        </button>
      </div>

    </div>
  );
}

