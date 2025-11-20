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

  const togglePresence = (idEtudiant) => {
    setPresences(presences.map(p =>
      p.id_etudiant === idEtudiant
        ? { ...p, presence: p.presence === 'present' ? 'absent' : 'present' }
        : p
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
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="mb-6">
          <BackButton />
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h1 className="text-2xl font-bold mb-4">Corriger l'appel</h1>
          <div className="mb-6">
            <p><strong>Cours:</strong> {appel?.nom_cours}</p>
            <p><strong>Date:</strong> {new Date(appel?.date_cours).toLocaleDateString('fr-FR')} - {appel?.creneau}</p>
          </div>

          <div className="space-y-3">
            {presences.map(etudiant => (
              <div
                key={etudiant.id_etudiant}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center gap-3">
                  {etudiant.photo ? (
                    <img src={etudiant.photo} alt="" className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="font-semibold">{etudiant.prenom[0]}{etudiant.nom[0]}</span>
                    </div>
                  )}
                  <div>
                    <p className="font-semibold">{etudiant.prenom} {etudiant.nom}</p>
                  </div>
                </div>
                <button
                  onClick={() => togglePresence(etudiant.id_etudiant)}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    etudiant.presence === 'present'
                      ? 'bg-green-100 text-green-800 hover:bg-green-200'
                      : 'bg-red-100 text-red-800 hover:bg-red-200'
                  }`}
                >
                  {etudiant.presence === 'present' ? '✓ Présent' : '✗ Absent'}
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="mt-6 w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AppelEdit;