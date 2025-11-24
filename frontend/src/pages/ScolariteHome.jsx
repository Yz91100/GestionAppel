import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNavigationHistory } from '../hooks/useNavigationHistory';
import BackButton from '../components/BackButton';
import { getCurrentUser } from '../services/authService';
import { getAbsencesFiltered, searchEtudiants, getGroupes, getEnseignants, getCours } from '../services/scolariteService';
import { UsersRound } from 'lucide-react';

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
    period: ''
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

      {/* 👉 BOUTON GESTION DES UTILISATEURS RESTAURÉ */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/scolarite/users')}
          className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg shadow p-6 text-left transition-all hover:shadow-lg"
        >
          <div className="flex items-center gap-4">
            <UsersRound className="w-8 h-8" />
            <div>
              <h3 className="text-lg font-semibold mb-1">Gestion des utilisateurs</h3>
              <p className="text-sm text-blue-100">Ajouter, consulter et supprimer des utilisateurs</p>
            </div>
          </div>
        </button>
      </div>

      {/* Recherche */}
      <div className="bg-white rounded shadow p-4 mb-6">
        <h2 className="text-xl font-semibold mb-3">Rechercher un étudiant</h2>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Nom ou prénom... (minimum 2 caractères)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            {searchTerm && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xl"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {isSearching && searchResults.length > 0 && (
          <div className="mt-4">
            <div className="flex justify-between items-center mb-3">
              <p className="text-sm text-gray-600">
                {searchResults.length} résultat(s) trouvé(s)
              </p>
              <button
                onClick={clearSearch}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                Réinitialiser
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {searchResults.map((etudiant) => (
                <div
                  key={etudiant.id_etudiant}
                  onClick={() => viewEtudiantDetails(etudiant.id_etudiant)}
                  className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    {etudiant.photo ? (
                      <img src={etudiant.photo} alt="" className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-xl font-semibold">{etudiant.prenom[0]}{etudiant.nom[0]}</span>
                      </div>
                    )}
                    <div>
                      <p className="font-semibold">{etudiant.prenom} {etudiant.nom}</p>
                      <p className="text-sm text-gray-600">{etudiant.groupes || 'Aucun groupe'}</p>
                      <p className="text-xs text-red-600">{etudiant.nb_absences_total} absences</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {isSearching && searchResults.length === 0 && searchTerm.length >= 2 && (
          <div className="mt-4 text-center text-gray-500">
            Aucun étudiant trouvé pour "{searchTerm}"
          </div>
        )}
      </div>

      {/* Affichage conditionnel : filtres et tableau seulement si pas en mode recherche */}
      {!isSearching && (
        <>
          {/* Filtres */}
          <div className="bg-white rounded shadow p-4 mb-6">
            <h2 className="text-xl font-semibold mb-3">Filtres</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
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
                className="px-4 py-2 border rounded"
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
                className="px-4 py-2 border rounded"
              >
                <option value="">Par période</option>
                <option value="day">Aujourd'hui</option>
                <option value="week">Cette semaine</option>
                <option value="month">Ce mois</option>
                <option value="year">Cette année</option>
              </select>
            </div>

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
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Chargement...</p>
              </div>
            ) : absences.length === 0 ? (
              <p className="p-4 text-center text-gray-500">Aucune absence trouvée</p>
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
        </>
      )}
    </div>
  );
}

export default ScolariteHome;