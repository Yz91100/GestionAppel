import { useLocation, useNavigate, useParams } from "react-router-dom";

export default function AppelReview() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { idCours } = useParams();

  // Si aucun état n'est passé → retour automatique
  if (!state || !state.presences) {
    return (
      <div className="p-10 text-center">
        <p className="text-gray-600 mb-4">Aucune donnée d'appel reçue.</p>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
        >
          Retour
        </button>
      </div>
    );
  }

  const etudiants = state.presences;

  // Tri par catégorie
  const presents = etudiants.filter(e => e.presence === "present");
  const retards = etudiants.filter(e => e.presence === "retard");
  const absents = etudiants.filter(e => e.presence === "absent");

  return (
    <div className="max-w-3xl mx-auto mt-10 px-4">

      {/* Bouton retour */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg shadow hover:bg-gray-200 transition"
      >
        ← Retour à la prise d'appel
      </button>

      {/* Titre */}
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        Validation de l'appel — Cours {idCours}
      </h1>

      {/* Présents */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-green-700 mb-3">✔ Présents ({presents.length})</h2>
        {presents.length === 0 ? (
          <p className="text-gray-500">Aucun étudiant présent</p>
        ) : (
          <ul className="space-y-2">
            {presents.map((e) => (
              <li key={e.id_etudiant} className="p-3 bg-green-50 rounded-lg border border-green-200">
                {e.prenom} {e.nom}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Retards */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-blue-700 mb-3">⏱ Retards ({retards.length})</h2>
        {retards.length === 0 ? (
          <p className="text-gray-500">Aucun étudiant en retard</p>
        ) : (
          <ul className="space-y-2">
            {retards.map((e) => (
              <li key={e.id_etudiant} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                {e.prenom} {e.nom}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Absents */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-red-700 mb-3">✖ Absents ({absents.length})</h2>
        {absents.length === 0 ? (
          <p className="text-gray-500">Aucun étudiant absent</p>
        ) : (
          <ul className="space-y-2">
            {absents.map((e) => (
              <li key={e.id_etudiant} className="p-3 bg-red-50 rounded-lg border border-red-200">
                {e.prenom} {e.nom}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Bouton confirmation */}
      <button
        onClick={() => navigate(`/enseignant/appel/${idCours}/confirmation`, {
          state: { presences: etudiants }
        })}
        className="w-full py-3 bg-black text-white text-lg rounded-xl shadow hover:bg-gray-900 transition"
      >
        Confirmer et enregistrer
      </button>
    </div>
  );
}
