import { useState, useEffect } from 'react';
import { getAbsencesFilteredByPeriod } from '../services/scolariteService';
import BackButton from './BackButton';

function AbsencesFilter() {
  const [period, setPeriod] = useState('month');
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Périodes disponibles
  const periods = [
    { value: 'day', label: 'Aujourd\'hui' },
    { value: 'week', label: 'Cette semaine' },
    { value: 'month', label: 'Ce mois' },
    { value: 'year', label: 'Cette année' }
  ];

  useEffect(() => {
    loadAbsences();
  }, [period]);

  const loadAbsences = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAbsencesFilteredByPeriod(period);
      setAbsences(data || []);
    } catch (err) {
      setError('Erreur lors du chargement des absences');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Trier les absences par étudiants pour compter les non justifiées
  const groupedAbsences = absences.reduce((acc, absence) => {
    const key = `${absence.id_etudiant}`;
    if (!acc[key]) {
      acc[key] = {
        id_etudiant: absence.id_etudiant,
        nom: absence.nom,
        prenom: absence.prenom,
        nom_groupe: absence.nom_groupe,
        absences: []
      };
    }
    acc[key].absences.push(absence);
    return acc;
  }, {});

  const etudiantsList = Object.values(groupedAbsences);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <BackButton homeOnly={true} />
        </div>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Filtrage des Absences
          </h1>
          <p className="text-gray-600">
            Consultez les absences filtrées par période
          </p>
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Sélectionner une période</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {periods.map(p => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={`px-4 py-3 rounded-lg font-medium transition-all ${
                  period === p.value
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Statistiques */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total d'absences</p>
                  <p className="text-2xl font-bold text-gray-800">{absences.length}</p>
                </div>
                <div className="text-3xl">📋</div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Étudiants concernés</p>
                  <p className="text-2xl font-bold text-gray-800">{etudiantsList.length}</p>
                </div>
                <div className="text-3xl">👥</div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Absence moyenne</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {etudiantsList.length > 0 
                      ? (absences.length / etudiantsList.length).toFixed(1)
                      : 0
                    }
                  </p>
                </div>
                <div className="text-3xl">📊</div>
              </div>
            </div>
          </div>
        )}

        {/* Contenu principal */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement des absences...</p>
          </div>
        ) : absences.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 text-lg">Aucune absence trouvée pour cette période</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Étudiant
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Groupe
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Cours
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Enseignant
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {absences.map((absence, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">
                          {absence.prenom} {absence.nom}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {absence.nom_groupe}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {absence.nom_cours}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {new Date(absence.date_cours).toLocaleDateString('fr-FR')}
                        <span className="ml-2 text-sm text-gray-500">
                          {absence.creneau}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {absence.enseignant_prenom} {absence.enseignant_nom}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AbsencesFilter;
