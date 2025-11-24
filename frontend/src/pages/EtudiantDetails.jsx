import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNavigationHistory } from '../hooks/useNavigationHistory';
import { getHistoriqueEtudiant } from '../services/scolariteService';
import BackButton from '../components/BackButton';

function EtudiantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  useNavigationHistory();

  const [historique, setHistorique] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistorique();
  }, [id]);

  const loadHistorique = async () => {
    try {
      const data = await getHistoriqueEtudiant(id);
      setHistorique(data);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <BackButton />
        <p>Chargement...</p>
      </div>
    );
  }

  const nbPresences = historique.filter(h => h.presence === 'present').length;
  const nbAbsences = historique.filter(h => h.presence === 'absent').length;
  const nbRetards = historique.filter(h => h.presence === 'retard').length;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <BackButton />
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Historique de l'étudiant</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-100 p-4 rounded shadow">
          <h3 className="font-bold text-blue-800">Total cours</h3>
          <p className="text-3xl font-bold text-blue-600">{historique.length}</p>
        </div>
        <div className="bg-green-100 p-4 rounded shadow">
          <h3 className="font-bold text-green-800">Présences</h3>
          <p className="text-3xl font-bold text-green-600">{nbPresences}</p>
        </div>
        <div className="bg-orange-100 p-4 rounded shadow">
          <h3 className="font-bold text-orange-800">Retards</h3>
          <p className="text-3xl font-bold text-orange-600">{nbRetards}</p>
        </div>
        <div className="bg-red-100 p-4 rounded shadow">
          <h3 className="font-bold text-red-800">Absences</h3>
          <p className="text-3xl font-bold text-red-600">{nbAbsences}</p>
        </div>
      </div>

      <div className="bg-white rounded shadow overflow-hidden">
        <h2 className="text-xl font-semibold p-4 bg-gray-100">Historique complet</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Cours</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Horaire</th>
                <th className="p-3 text-left">Enseignant</th>
                <th className="p-3 text-center">Statut</th>
                <th className="p-3 text-center">Retard (min)</th>
              </tr>
            </thead>
            <tbody>
              {historique.map((h, idx) => (
                <tr key={idx} className="border-t hover:bg-gray-50">
                  <td className="p-3">{h.nom_cours}</td>
                  <td className="p-3">{new Date(h.date_cours).toLocaleDateString('fr-FR')}</td>
                  <td className="p-3">{h.creneau}</td>
                  <td className="p-3">{h.enseignant_prenom} {h.enseignant_nom}</td>
                  <td className="p-3 text-center">
                    {h.presence === 'present' && (
                      <span className="px-3 py-1 bg-green-600 text-white rounded font-semibold">Présent</span>
                    )}
                    {h.presence === 'retard' && (
                      <span className="px-3 py-1 bg-orange-600 text-white rounded font-semibold">Retard</span>
                    )}
                    {h.presence === 'absent' && (
                      <span className="px-3 py-1 bg-red-600 text-white rounded font-semibold">Absent</span>
                    )}
                  </td>
                  <td className="p-3 text-center">
                    {h.presence === 'retard' && h.minutes_retard ? (
                      <span className="font-semibold text-orange-700">{h.minutes_retard} min</span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default EtudiantDetails;
