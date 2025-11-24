import { useState, useEffect } from 'react';
import { Wrench, UsersRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNavigationHistory } from '../hooks/useNavigationHistory';
import BackButton from '../components/BackButton';
import { getCurrentUser } from '../services/authService';
import { getAbsencesFiltered, searchEtudiants, getGroupes, getEnseignants, getCours } from '../services/scolariteService';

function ScolariteHome() {
  const navigate = useNavigate();
  useNavigationHistory();
  const user = getCurrentUser();

  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const [filters, setFilters] = useState({
    idGroupe: '',
    idEnseignant: '',
    idMatiere: '',
    dateDebut: '',
    dateFin: '',
    period: '' // Nouveau filtre par période
  });

  const [groupes, setGroupes] = useState([]);
  const [enseignants, setEnseignants] = useState([]);
  const [cours, setCours] = useState([]);

  useEffect(() => {
    loadFiltersData();
    loadAbsences();
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchTerm.trim().length >= 2) {
        handleSearch();
      } else if (searchTerm.trim().length === 0) {
        setSearchResults([]);
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  const loadFiltersData = async () => {
    try {
      const [g, e, c] = await Promise.all([
        getGroupes(),
        getEnseignants(),
        getCours()
      ]);
      setGroupes(g);
      setEnseignants(e);
      setCours(c);
    } catch (error) {
      console.error('Erreur chargement filtres:', error);
    }
  };

  const loadAbsences = async () => {
    setLoading(true);
    try {
      const data = await getAbsencesFiltered(filters);
      setAbsences(data);
    } catch (error) {
      console.error('Erreur chargement absences:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (searchTerm.length < 2) return;
    try {
      setIsSearching(true);
      const results = await searchEtudiants(searchTerm);
      setSearchResults(results);
    } catch (error) {
      console.error('Erreur recherche:', error);
    }
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchResults([]);
    setIsSearching(false);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    const newFilters = { ...filters, [name]: value };
    
    // Convertir la période en dates si nécessaire
    if (name === 'period' && value) {
      const now = new Date();
      let dateDebut, dateFin;
      
      switch(value) {
        case 'day':
          dateDebut = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          dateFin = new Date(dateDebut.getTime() + 24 * 60 * 60 * 1000);
          break;
        case 'week':
          const dayOfWeek = now.getDay();
          dateDebut = new Date(now.getTime() - dayOfWeek * 24 * 60 * 60 * 1000);
          dateFin = new Date(dateDebut.getTime() + 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          dateDebut = new Date(now.getFullYear(), now.getMonth(), 1);
          dateFin = new Date(now.getFullYear(), now.getMonth() + 1, 1);
          break;
        case 'year':
          dateDebut = new Date(now.getFullYear(), 0, 1);
          dateFin = new Date(now.getFullYear() + 1, 0, 1);
          break;
        default:
          dateDebut = null;
          dateFin = null;
      }
      
      if (dateDebut && dateFin) {
        newFilters.dateDebut = dateDebut.toISOString().split('T')[0];
        newFilters.dateFin = dateFin.toISOString().split('T')[0];
      } else {
        newFilters.dateDebut = '';
        newFilters.dateFin = '';
      }
    }
    
    setFilters(newFilters);
  };

  const applyFilters = () => {
    loadAbsences();
  };

  const viewEtudiantDetails = (idEtudiant) => {
    navigate(`/scolarite/etudiant/${idEtudiant}`);
  };

  const editAppel = (idAppel) => {
    navigate(`/scolarite/appel/${idAppel}/edit`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <BackButton />
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        Tableau de bord Scolarité
      </h1>

      {/* Recherche */}
      <div className="bg-white rounded shadow p-4 mb-6">
        <h2 className="text-xl font-semibold mb-3">Rechercher un étudiant</h2>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Nom ou prénom..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 border rounded"
          />
          {isSearching && (
            <button
              onClick={clearSearch}
              className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
            >
              Effacer
            </button>
          )}
        </div>

        {searchResults.length > 0 && (
          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-2">{searchResults.length} résultat(s) trouvé(s)</p>
            <div className="space-y-2">
              {searchResults.map((etudiant) => (
                <div
                  key={etudiant.id_etudiant}
                  onClick={() => viewEtudiantDetails(etudiant.id_etudiant)}
                  className="p-3 border rounded hover:bg-gray-50 cursor-pointer"
                >
                  <p className="font-semibold">{etudiant.prenom} {etudiant.nom}</p>
                  <p className="text-sm text-gray-600">{etudiant.groupes || 'Aucun groupe'}</p>
                  <p className="text-sm text-red-600">{etudiant.nb_absences_total} absences</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Filtres */}
      <div className="bg-white rounded shadow p-4 mb-6">
        <h2 className="text-xl font-semibold mb-3">Filtres</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <select
            name="idGroupe"
            value={filters.idGroupe}
            onChange={handleFilterChange}
            className="px-4 py-2 border rounded"
          >
            <option value="">Tous les groupes</option>
            {groupes.map((g) => (
              <option key={g.id_groupe} value={g.id_groupe}>
                {g.nom_groupe}
              </option>
            ))}
          </select>

          <select
            name="idEnseignant"
            value={filters.idEnseignant}
            onChange={handleFilterChange}
            className="px-4 py-2 border rounded"
          >
            <option value="">Tous les enseignants</option>
            {enseignants.map((e) => (
              <option key={e.id_utilisateur} value={e.id_utilisateur}>
                {e.prenom} {e.nom}
              </option>
            ))}
          </select>

                <select
                  name="idMatiere"
                  value={filters.idMatiere}
                  onChange={handleFilterChange}
                  className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Tous les cours</option>
                  {cours.map(c => (
                    <option key={c.id_matiere} value={c.id_matiere}>
                      {c.nom_cours}
                    </option>
                  ))}
                </select>

                <select
                  name="period"
                  value={filters.period}
                  onChange={handleFilterChange}
                  className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Par période</option>
                  <option value="day">Aujourd'hui</option>
                  <option value="week">Cette semaine</option>
                  <option value="month">Ce mois</option>
                  <option value="year">Cette année</option>
                </select>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm mb-1">Date début</label>
            <input
              type="date"
              name="dateDebut"
              value={filters.dateDebut}
              onChange={handleFilterChange}
              className="w-full px-4 py-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Date fin</label>
            <input
              type="date"
              name="dateFin"
              value={filters.dateFin}
              onChange={handleFilterChange}
              className="w-full px-4 py-2 border rounded"
            />
          </div>
        </div>

        <button
          onClick={applyFilters}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Appliquer les filtres
        </button>
      </div>

      {/* Liste des absences et retards */}
      <div className="bg-white rounded shadow overflow-hidden">
        <h2 className="text-xl font-semibold p-4 bg-gray-100">
          Absences et Retards ({absences.length})
        </h2>
        {loading ? (
          <p className="p-4">Chargement...</p>
        ) : absences.length === 0 ? (
          <p className="p-4">Aucune absence trouvée</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">Étudiant</th>
                  <th className="p-3 text-left">Groupe</th>
                  <th className="p-3 text-left">Cours</th>
                  <th className="p-3 text-left">Date</th>
                  <th className="p-3 text-left">Horaire</th>
                  <th className="p-3 text-left">Enseignant</th>
                  <th className="p-3 text-center">Statut</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {absences.map((abs, idx) => (
                  <tr key={idx} className="border-t hover:bg-gray-50">
                    <td className="p-3">
                      <div className="font-semibold">{abs.prenom} {abs.nom}</div>
                    </td>
                    <td className="p-3">{abs.nom_groupe}</td>
                    <td className="p-3">{abs.nom_cours}</td>
                    <td className="p-3">{new Date(abs.date_cours).toLocaleDateString('fr-FR')}</td>
                    <td className="p-3">{abs.creneau}</td>
                    <td className="p-3">{abs.enseignant_prenom} {abs.enseignant_nom}</td>
                    <td className="p-3 text-center">
                      {abs.presence === "present" && (
                        <span className="px-2 py-1 bg-green-600 text-white rounded text-sm font-semibold">Présent</span>
                      )}
                      {abs.presence === "absent" && (
                        <span className="px-2 py-1 bg-red-600 text-white rounded text-sm font-semibold">Absent</span>
                      )}
                      {abs.presence === "retard" && (
                        <span className="px-2 py-1 bg-blue-600 text-white rounded text-sm font-semibold">
                          Retard {abs.minutes_retard ? `(${abs.minutes_retard} min)` : ''}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => editAppel(abs.id_appel)}
                        className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                      >
                        Corriger
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ScolariteHome;