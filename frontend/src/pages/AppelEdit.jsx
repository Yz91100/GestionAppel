import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNavigationHistory } from '../hooks/useNavigationHistory';
import { getAppelDetails, updateAppel } from '../services/scolariteService';
import BackButton from '../components/BackButton';

function AppelEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  useNavigationHistory();

  const [appel, setAppel] = useState(null);
  const [presences, setPresences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadAppel();
  }, [id]);

  const loadAppel = async () => {
    try {
      const data = await getAppelDetails(id);
      setAppel(data);
      setPresences(data.etudiants);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const togglePresence = (idEtudiant, newPresence) => {
    setPresences(presences.map(p =>
      p.id_etudiant === idEtudiant
        ? { ...p, presence: newPresence, minutes_retard: newPresence === 'retard' ? (p.minutes_retard || 5) : null }
        : p
    ));
  };

  const setMinutesRetard = (idEtudiant, minutes) => {
    setPresences(presences.map(p =>
      p.id_etudiant === idEtudiant ? { ...p, minutes_retard: minutes } : p
    ));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateAppel(id, presences);
      alert('Appel corrigé avec succès');
      navigate('/scolarite');
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la correction');
    } finally {
      setSaving(false);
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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <BackButton />
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Corriger l'appel</h1>

      <div className="bg-white rounded shadow p-4 mb-6">
        <p><strong>Cours:</strong> {appel?.nom_cours}</p>
        <p><strong>Date:</strong> {new Date(appel?.date_cours).toLocaleDateString('fr-FR')}</p>
        <p><strong>Horaire:</strong> {appel?.creneau}</p>
      </div>

      <div className="bg-white rounded shadow overflow-hidden mb-6">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Nom</th>
              <th className="p-3 text-left">Prénom</th>
              <th className="p-3 text-center">Statut</th>
              <th className="p-3 text-center">Retard (min)</th>
            </tr>
          </thead>
          <tbody>
            {presences.map((etudiant) => (
              <tr key={etudiant.id_etudiant} className="border-t hover:bg-gray-50">
                <td className="p-3">{etudiant.nom}</td>
                <td className="p-3">{etudiant.prenom}</td>
                <td className="p-3">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => togglePresence(etudiant.id_etudiant, 'present')}
                      className={`px-3 py-1 rounded font-semibold ${
                        etudiant.presence === 'present' ? 'bg-green-600 text-white' : 'bg-gray-200'
                      }`}
                    >
                      Présent
                    </button>
                    <button
                      onClick={() => togglePresence(etudiant.id_etudiant, 'retard')}
                      className={`px-3 py-1 rounded font-semibold ${
                        etudiant.presence === 'retard' ? 'bg-orange-600 text-white' : 'bg-gray-200'
                      }`}
                    >
                      Retard
                    </button>
                    <button
                      onClick={() => togglePresence(etudiant.id_etudiant, 'absent')}
                      className={`px-3 py-1 rounded font-semibold ${
                        etudiant.presence === 'absent' ? 'bg-red-600 text-white' : 'bg-gray-200'
                      }`}
                    >
                      Absent
                    </button>
                  </div>
                </td>
                <td className="p-3 text-center">
                  {etudiant.presence === 'retard' ? (
                    <select
                      value={etudiant.minutes_retard || 5}
                      onChange={(e) => setMinutesRetard(etudiant.id_etudiant, parseInt(e.target.value))}
                      className="px-2 py-1 border rounded"
                    >
                      <option value={5}>5 min</option>
                      <option value={10}>10 min</option>
                      <option value={15}>15 min</option>
                      <option value={20}>20 min</option>
                      <option value={25}>25 min</option>
                      <option value={30}>30 min</option>
                      <option value={35}>35 min</option>
                      <option value={40}>40 min</option>
                      <option value={45}>45 min</option>
                      <option value={50}>50 min</option>
                      <option value={55}>55 min</option>
                      <option value={60}>60 min</option>
                    </select>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => navigate('/scolarite')}
          className="px-6 py-2 bg-gray-300 rounded hover:bg-gray-400"
        >
          Annuler
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
        </button>
      </div>
    </div>
  );
}

export default AppelEdit;
