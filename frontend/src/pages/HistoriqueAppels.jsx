import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getHistoriqueAppels } from "../services/enseignantService";

function HistoriqueAppels() {
  const [appels, setAppels] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  const user = JSON.parse(localStorage.getItem("user"));
  const idEnseignant = user?.id_utilisateur;

  useEffect(() => {
    loadHistorique();
  }, []);

  const loadHistorique = async () => {
    try {
      setLoading(true);
      const data = await getHistoriqueAppels(idEnseignant);
      setAppels(data);
    } catch (error) {
      console.error("Erreur chargement historique:", error);
    } finally {
      setLoading(false);
    }
  };

  const viewDetails = (appel) => {
    navigate(`/enseignant/historique/details/${appel.id_appel}`, { 
      state: { 
        appel: {
          ...appel,
          etudiants: appel.etudiants
        },
        readOnly: true
      } 
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <button
          onClick={() => navigate("/enseignant")}
          className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
        >
          ← Retour
        </button>

        <h1 className="text-3xl font-bold">Historique des appels validés</h1>

        {appels.length === 0 ? (
          <div className="bg-white p-6 rounded-lg shadow text-center text-gray-500">
            Aucun appel validé pour le moment
          </div>
        ) : (
          <div className="space-y-4">
            {appels.map((appel) => (
              <div
                key={appel.id_appel}
                className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition"
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold">{appel.nom_cours}</h3>
                    <p className="text-gray-600">
                      {appel.nom_groupe} • Salle {appel.id_salle}
                    </p>
                    <p className="text-gray-600">
                      {new Date(appel.date_cours).toLocaleDateString('fr-FR')} • {appel.heure_debut} - {appel.heure_fin}
                    </p>
                    <p className="text-sm text-gray-500">
                      Validé le {new Date(appel.date_appel).toLocaleDateString('fr-FR')}
                    </p>
                  </div>

                  <div className="text-right space-y-2">
                    <div className="flex gap-4">
                      <span className="text-green-600 font-semibold">
                        ✓ {appel.nb_presents} présents
                      </span>
                      <span className="text-orange-600 font-semibold">
                        ⏰ {appel.nb_retards} retards
                      </span>
                      <span className="text-red-600 font-semibold">
                        ✗ {appel.nb_absents} absents
                      </span>
                    </div>
                    <button
                      onClick={() => viewDetails(appel)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Voir détails
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default HistoriqueAppels;