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
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const etudiant = historique[0] || {};
  const nbAbsences = historique.filter(h => h.presence === 'absent').length;
  const nbPresences = historique.filter(h => h.presence === 'present').length;
  const nbRetards = historique.filter(h => h.presence === 'retard').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="mb-6">
          <BackButton />
        </div>

        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h1 className="text-2xl font-bold mb-4">Historique de l'étudiant #{id}</h1>
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Total cours</p>
              <p className="text-2xl font-bold">{historique.length}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Présences</p>
              <p className="text-2xl font-bold text-green-600">{nbPresences}</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-sm text-gray-600">Retards</p>
              <p className="text-2xl font-bold text-blue-600">{nbRetards}</p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Absences</p>
              <p className="text-2xl font-bold text-red-600">{nbAbsences}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Historique complet</h2>
          <div className="space-y-2">
            {historique.map((h, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg border-l-4 ${
                  h.presence === 'absent' 
                    ? 'border-red-500 bg-red-50' 
                    : h.presence === 'retard'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-green-500 bg-green-50'
                }`}
              >
                <div className="flex justify-between">
                  <div>
                    <p className="font-semibold">{h.nom_cours}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(h.date_cours).toLocaleDateString('fr-FR')} - {h.heure_debut} - {h.heure_fin}
                    </p>
                    <p className="text-sm">Prof: {h.enseignant_prenom} {h.enseignant_nom}</p>
                  </div>
                  <div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        h.presence === 'absent'
                          ? 'bg-red-100 text-red-800'
                          : h.presence === 'retard'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {h.presence === 'absent' ? 'Absent' : h.presence === 'retard' ? `Retard${h.minutes_retard ? ` (${h.minutes_retard} min)` : ''}` : 'Présent'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EtudiantDetails;