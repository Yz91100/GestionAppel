import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout, getCurrentUser } from '../services/authService';
import { 
  getAbsencesFiltered, 
  searchEtudiants, 
  getGroupes, 
  getEnseignants,
  getCours // ← AJOUTER
} from '../services/scolariteService';

function ScolariteHome() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  
  // Filtres (AJOUTER idCours)
  const [filters, setFilters] = useState({
    idGroupe: '',
    idEnseignant: '',
    idCours: '', // ← AJOUTER
    dateDebut: '',
    dateFin: ''
  });
  
  const [groupes, setGroupes] = useState([]);
  const [enseignants, setEnseignants] = useState([]);
  const [cours, setCours] = useState([]); // ← AJOUTER

  useEffect(() => {
    loadFiltersData();
    loadAbsences();
  }, []);

  const loadFiltersData = async () => {
    try {
      const [grp, ens, crs] = await Promise.all([
        getGroupes(), 
        getEnseignants(),
        getCours() // ← AJOUTER
      ]);
      setGroupes(grp);
      setEnseignants(ens);
      setCours(crs); // ← AJOUTER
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
      const results = await searchEtudiants(searchTerm);
      setSearchResults(results);
    } catch (error) {
      console.error('Erreur recherche:', error);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const applyFilters = () => {
    loadAbsences();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const viewEtudiantDetails = (idEtudiant) => {
    navigate(`/scolarite/etudiant/${idEtudiant}`);
  };

  const editAppel = (idAppel) => {
    navigate(`/scolarite/appel/${idAppel}/edit`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard Scolarité</h1>
            <p className="text-sm text-gray-600">Bonjour {user?.prenom} {user?.nom}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Déconnexion
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Boutons d'accès aux nouvelles fonctionnalités */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/scolarite/absences-filter')}
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg shadow p-6 text-left transition-all hover:shadow-lg"
          >
            <div className="text-2xl mb-2">📊</div>
            <h3 className="text-lg font-semibold mb-1">Filtrer les absences</h3>
            <p className="text-sm text-blue-100">Consultez les absences par période (jour, semaine, mois, année)</p>
          </button>
          
          <button
            onClick={() => navigate('/scolarite/users')}
            className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-lg shadow p-6 text-left transition-all hover:shadow-lg"
          >
            <div className="text-2xl mb-2">👥</div>
            <h3 className="text-lg font-semibold mb-1">Gestion des utilisateurs</h3>
            <p className="text-sm text-purple-100">Ajouter, consulter et supprimer des utilisateurs</p>
          </button>
        </div>

        {/* US33 - Recherche étudiant */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Rechercher un étudiant</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Nom ou prénom..."
              className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button
              onClick={handleSearch}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Rechercher
            </button>
          </div>
          
          {searchResults.length > 0 && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                      <p className="text-sm text-gray-600">{etudiant.nom_groupe}</p>
                      <p className="text-xs text-red-600">{etudiant.nb_absences_total} absences</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* US30, US34 - Filtres (MODIFIÉ : grid-cols-5 au lieu de 4) */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Filtrer les absences</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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

            {/* ← AJOUTER CE SELECT */}
            <select
              name="idCours"
              value={filters.idCours}
              onChange={handleFilterChange}
              className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tous les cours</option>
              {cours.map(c => (
                <option key={c.id_cours} value={c.id_cours}>
                  {c.nom_cours} - {new Date(c.date_cours).toLocaleDateString('fr-FR')}
                </option>
              ))}
            </select>

            <input
              type="date"
              name="dateDebut"
              value={filters.dateDebut}
              onChange={handleFilterChange}
              className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />

            <input
              type="date"
              name="dateFin"
              value={filters.dateFin}
              onChange={handleFilterChange}
              className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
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
                    <th className="px-4 py-3 text-left text-sm font-semibold">Enseignant</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {absences.map((absence, idx) => (
                    <tr key={idx} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <button
                          onClick={() => viewEtudiantDetails(absence.id_etudiant)}
                          className="text-blue-600 hover:underline font-medium"
                        >
                          {absence.prenom} {absence.nom}
                        </button>
                      </td>
                      <td className="px-4 py-3">{absence.nom_groupe}</td>
                      <td className="px-4 py-3">{absence.nom_cours}</td>
                      <td className="px-4 py-3">
                        {new Date(absence.date_cours).toLocaleDateString('fr-FR')} - {absence.creneau}
                      </td>
                      <td className="px-4 py-3">
                        {absence.enseignant_prenom} {absence.enseignant_nom}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => editAppel(absence.id_appel)}
                          className="text-sm px-3 py-1 bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200"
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
    </div>
  );
}

export default ScolariteHome;