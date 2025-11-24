import { useState, useEffect } from 'react';
import { Wrench, UsersRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNavigationHistory } from '../hooks/useNavigationHistory';
import { getCurrentUser } from '../services/authService';
import { 
  getAbsencesFiltered, 
  searchEtudiants, 
  getGroupes, 
  getEnseignants,
  getCours
} from '../services/scolariteService';

function ScolariteHome() {
  const navigate = useNavigate();
  useNavigationHistory();
  const user = getCurrentUser();
  
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false); // 👈 AJOUT
  
  // Filtres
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

  // 👉 AJOUT : Recherche en temps réel avec debounce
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
      setIsSearching(true); // 👈 AJOUT
      const results = await searchEtudiants(searchTerm);
      setSearchResults(results);
    } catch (error) {
      console.error('Erreur recherche:', error);
    }
  };

  // 👉 AJOUT : Fonction pour réinitialiser la recherche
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
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Boutons d'accès aux nouvelles fonctionnalités */}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
          <button
            onClick={() => navigate('/scolarite/users')}
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg shadow p-6 text-left transition-all hover:shadow-lg"
          >
            <div className="text-2xl mb-2"><UsersRound /></div>
            <h3 className="text-lg font-semibold mb-1">Gestion des utilisateurs</h3>
            <p className="text-sm text-purple-100">Ajouter, consulter et supprimer des utilisateurs</p>
          </button>
        </div>

        

        {/* US33 - Recherche étudiant MODIFIÉE */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Rechercher un étudiant</h2>
          <div className="flex gap-2">
            {/* 👉 MODIFICATION : Ajout bouton X et suppression du bouton Rechercher */}
            <div className="flex-1 relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Nom ou prénom... (minimum 2 caractères)"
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
          
          {/* 👉 AJOUT : Affichage conditionnel */}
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
                {searchResults.map(etudiant => (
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

          {/* 👉 AJOUT : Message si aucun résultat */}
          {isSearching && searchResults.length === 0 && searchTerm.length >= 2 && (
            <div className="mt-4 text-center text-gray-500">
              Aucun étudiant trouvé pour "{searchTerm}"
            </div>
          )}
        </div>

        {/* 👉 AJOUT : Condition pour afficher filtres et absences */}
        {!isSearching && (
          <>
            {/* US30, US34 - Filtres */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold mb-4">Filtrer les absences</h2>
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <select
                  name="idGroupe"
                  value={filters.idGroupe}
                  onChange={handleFilterChange}
                  className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Tous les groupes</option>
                  {groupes.map(g => (
                    <option key={g.id_groupe} value={g.id_groupe}>{g.nom_groupe}</option>
                  ))}
                </select>

                <select
                  name="idEnseignant"
                  value={filters.idEnseignant}
                  onChange={handleFilterChange}
                  className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Tous les enseignants</option>
                  {enseignants.map(e => (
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

                <div>
                  <label className="block text-sm text-gray-600 mb-1">À partir de :</label>
                  <input
                    type="date"
                    name="dateDebut"
                    value={filters.dateDebut}
                    onChange={handleFilterChange}
                    className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Jusqu'à :</label>
                  <input
                    type="date"
                    name="dateFin"
                    value={filters.dateFin}
                    onChange={handleFilterChange}
                    className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <button
                onClick={applyFilters}
                className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Appliquer les filtres
              </button>
            </div>

            {/* US30, US31, US34 - Tableau des absences */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold mb-4">Liste des absences ({absences.length})</h2>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-4 text-gray-600">Chargement...</p>
                </div>
              ) : absences.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Aucune absence trouvée</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-4 py-3 text-left text-sm font-semibold">Étudiant</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Groupe</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Cours</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Date</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Horaire</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Enseignant</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {absences.map((abs) => (
                        <tr key={`${abs.id_etudiant}-${abs.id_cours}`} className="hover:bg-gray-50">
                          <td className="px-4 py-3 border-b">{abs.prenom} {abs.nom}</td>
                          <td className="px-4 py-3 border-b">{abs.nom_groupe}</td>
                          <td className="px-4 py-3 border-b">{abs.nom_cours}</td>
                          <td className="px-4 py-3 border-b">{new Date(abs.date_cours).toLocaleDateString('fr-FR')}</td>
                          <td className="px-4 py-3 border-b">{abs.creneau}</td>
                          <td className="px-4 py-3 border-b">{abs.enseignant_prenom} {abs.enseignant_nom}</td>
                          <td className="px-4 py-3 border-b">
                            <button
                              onClick={() => editAppel(abs.id_appel)}
                              className="text-blue-600 hover:underline"
                            >
                              Corriger <Wrench className="inline-block ml-1" />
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
    </div>
  );
}

export default ScolariteHome;