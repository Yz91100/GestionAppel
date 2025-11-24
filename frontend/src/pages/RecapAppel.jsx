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
      <div className="p-6">
        <BackButton />
        <p>Aucun appel trouvé.</p>
      </div>
    );
  }

  const presents = etudiants.filter(e => e.presence === "present" || e.presence === "P");
  const retards = etudiants.filter(e => e.presence === "retard" || e.presence === "R");
  const absents = etudiants.filter(e => e.presence === "absent" || e.presence === "A");

  async function handleValider() {
    try {
      const token = localStorage.getItem("token");

      const presencesBD = etudiants.map(e => ({
        id_etudiant: e.id_etudiant,
        presence: e.presence,
        minutes_retard: e.presence === "R" || e.presence === "retard" ? e.minutes_retard : null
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

  const renderEtudiantCard = (e) => (
    <div
      key={e.id_etudiant}
      className="flex items-center gap-3 p-3 bg-white rounded-lg shadow-sm border"
    >
      {e.photo ? (
        <img
          src={e.photo}
          alt={`${e.nom} ${e.prenom}`}
          className="w-12 h-12 rounded-full object-cover"
        />
      ) : (
        <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
          <span className="text-gray-600 font-bold text-lg">
            {e.nom?.[0]}{e.prenom?.[0]}
          </span>
        </div>
      )}
      <div className="flex-1">
        <p className="font-semibold text-gray-800">
          {e.nom} {e.prenom}
          {(e.presence === "R" || e.presence === "retard") && e.minutes_retard && (
            <span className="text-blue-700 ml-2 font-bold">
              ({e.minutes_retard} min)
            </span>
          )}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <BackButton />
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Récapitulatif de l'appel</h1>

      {/* Statistiques globales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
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

      {/* Colonnes des étudiants avec fond transparent */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Colonne Présents */}
        <div className="bg-green-50 bg-opacity-30 p-4 rounded-lg border border-green-300">
          <h3 className="text-lg font-bold text-green-800 mb-4 text-center border-b-2 border-green-400 pb-2">
            ✅ Présents
          </h3>
          <div className="space-y-3">
            {presents.length > 0 ? (
              presents.map(renderEtudiantCard)
            ) : (
              <p className="text-gray-500 text-center italic">Aucun étudiant présent</p>
            )}
          </div>
        </div>

        {/* Colonne Retards */}
        <div className="bg-blue-50 bg-opacity-30 p-4 rounded-lg border border-blue-300">
          <h3 className="text-lg font-bold text-blue-800 mb-4 text-center border-b-2 border-blue-400 pb-2">
            ⏰ Retards
          </h3>
          <div className="space-y-3">
            {retards.length > 0 ? (
              retards.map(renderEtudiantCard)
            ) : (
              <p className="text-gray-500 text-center italic">Aucun retard</p>
            )}
          </div>
        </div>

        {/* Colonne Absents */}
        <div className="bg-red-50 bg-opacity-30 p-4 rounded-lg border border-red-300">
          <h3 className="text-lg font-bold text-red-800 mb-4 text-center border-b-2 border-red-400 pb-2">
            ❌ Absents
          </h3>
          <div className="space-y-3">
            {absents.length > 0 ? (
              absents.map(renderEtudiantCard)
            ) : (
              <p className="text-gray-500 text-center italic">Aucun absent</p>
            )}
          </div>
        </div>
      </div>

      {/* Bouton de validation */}
      <div className="flex justify-center">
        <button
          onClick={handleValider}
          className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition shadow-lg"
        >
          ✅ Valider l'appel
        </button>
      </div>
    </div>
  );
}