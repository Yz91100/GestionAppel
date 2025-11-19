import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCours } from '../services/scolariteService';

function TeacherHome() {
  const navigate = useNavigate();
  const [cours, setCours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterView, setFilterView] = useState('today');
  const [today] = useState(new Date().toISOString().split('T')[0]);
  const user = JSON.parse(localStorage.getItem("user"));
  const idEnseignant = user?.id_utilisateur;

  // Helper pour obtenir une date avec offset (jours)
  const getDateOffset = (daysOffset) => {
    const date = new Date(today);
    date.setDate(date.getDate() + daysOffset);
    return date.toISOString().split('T')[0];
  };

  // Données d'exemple
  const getDefaultCours = () => [
    {
      id_cours: 1,
      nom_cours: 'Probabilités et Statistiques',
      salle: 'A110',
      groupe_nom: 'FISE 1A',
      heure: '09:00 - 11:00',
      date_cours: today
    },
    {
      id_cours: 2,
      nom_cours: 'Estimation',
      salle: 'J210',
      groupe_nom: 'FISE 2B',
      heure: '14:00 - 16:00',
      date_cours: today
    },
    {
      id_cours: 3,
      nom_cours: 'Analyse Numérique',
      salle: 'B305',
      groupe_nom: 'FISE 1B',
      heure: '10:30 - 12:30',
      date_cours: getDateOffset(1)
    },
    {
      id_cours: 4,
      nom_cours: 'Algorithmes Avancés',
      salle: 'C410',
      groupe_nom: 'FISE 2A',
      heure: '15:00 - 17:00',
      date_cours: getDateOffset(2)
    },
    {
      id_cours: 5,
      nom_cours: 'Bases de Données',
      salle: 'D520',
      groupe_nom: 'FISE 1A',
      heure: '08:00 - 10:00',
      date_cours: getDateOffset(3)
    }
  ];

  useEffect(() => {
    loadCours();
  }, []);

  const loadCours = async () => {
<<<<<<< HEAD
  try {
    setLoading(true);

    let data = await getCours(idEnseignant);

    // normalisation des dates renvoyées par PostgreSQL
    data = data.map(c => ({
      ...c,
      date_cours: c.date_cours?.split("T")[0]
    }));

    setCours(data && data.length > 0 ? data : getDefaultCours());
    
  } catch (err) {
    console.error('Erreur chargement cours:', err);
    setCours(getDefaultCours());
  } finally {
    setLoading(false);
  }
};


=======
    try {
      setLoading(true);
      const data = await getCours();
      console.log('🔍 getCours retourné:', data);
      
      // Si on reçoit des données du backend, les utiliser TOUJOURS
      if (data && Array.isArray(data) && data.length > 0) {
        console.log('✅ Utilisation des vrais cours:', data);
        // Formater les données du backend
        const coursFormatted = data.map(c => ({
          ...c,
          heure: c.heure || c.creneau || '09:00 - 11:00',
          salle: c.salle || 'Salle TBD',
          groupe_nom: c.groupe_nom || 'Groupe TBD'
        }));
        setCours(coursFormatted);
      } else {
        console.log('⚠️ Pas de cours de l\'API, utilisation des defaults');
        // Sinon utiliser les données d'exemple
        setCours(getDefaultCours());
      }
    } catch (err) {
      console.error('❌ Erreur chargement cours:', err);
      console.log('💬 Utilisation des cours par défaut en cas d\'erreur');
      setCours(getDefaultCours());
    } finally {
      setLoading(false);
    }
  };
>>>>>>> ebbfd5820236d055214d882303c22aa6892d21a4

  // Filtrer les cours
  const getFilteredCours = () => {
    if (filterView === 'today') {
      return cours.filter(c => c.date_cours === today);
    } else {
      // Semaine actuelle (7 jours)
      const endOfWeek = new Date(today);
      endOfWeek.setDate(endOfWeek.getDate() + 7);
      const endOfWeekStr = endOfWeek.toISOString().split('T')[0];
      return cours.filter(c => c.date_cours >= today && c.date_cours <= endOfWeekStr);
    }
  };

  const filteredCours = getFilteredCours();



  


  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">

        {/* Section Cours d'aujourd'hui */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            📅 Cours d'aujourd'hui
          </h2>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Chargement de vos cours...</p>
            </div>
          ) : cours.filter(c => c.date_cours === today).length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">Aucun cours aujourd'hui</p>
            </div>
          ) : (
            <div className="overflow-x-auto pb-4">
              <div className="flex gap-4 min-w-min">
                {cours.filter(c => c.date_cours === today).map((course) => (
                  <div
                    key={course.id_cours}
                    className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg hover:shadow-lg transition-all p-5 flex-shrink-0 w-80"
                  >
                    <div className="space-y-3">
                      <div>
                        <h3 className="text-lg font-bold text-gray-800">{course.nom_cours}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          👥 <span className="font-semibold">{course.nom_groupe}</span>
                        </p>
                      </div>

                      <div className="space-y-2 text-sm text-gray-700">
                        <p>📍 <span className="font-semibold">{course.salle}</span></p>
                        {course.heure && <p>🕐 <span className="font-semibold">{course.heure}</span></p>}
                      </div>

                      {/* BOUTON MODIFIÉ */}
                      <button
                        onClick={() => navigate(`/enseignant/appel/${course.id_cours}/mode`)}
                        className="w-full mt-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-all shadow-md hover:shadow-lg"
                      >
                        Faire l'appel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Section Vos cours */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">📚 Vos cours</h2>

          <div className="flex gap-3 mb-6">
            <button
              onClick={() => setFilterView('today')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                filterView === 'today'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Aujourd'hui
            </button>

            <button
              onClick={() => setFilterView('week')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                filterView === 'week'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Cette semaine
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Chargement...</p>
            </div>
          ) : filteredCours.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {filterView === 'today' ? 'Aucun cours aujourd\'hui' : 'Aucun cours cette semaine'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCours.map((course) => (
                <div
                  key={course.id_cours}
                  className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-lg hover:shadow-lg transition-all p-6 cursor-pointer hover:border-blue-300"
                >
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">{course.nom_cours}</h3>
                      <p className="text-sm text-gray-600 mt-2">
                        👥 <span className="font-semibold">{course.nom_groupe}</span>
                      </p>
                    </div>

                    <div className="space-y-2 text-sm text-gray-700">
                      <p>📍 <span className="font-semibold">{course.salle}</span></p>
                      {course.heure && <p>🕐 <span className="font-semibold">{course.heure}</span></p>}
                      {course.date_cours && (
                        <p>📅 <span className="font-semibold">
                          {new Date(course.date_cours).toLocaleDateString('fr-FR')}
                        </span></p>
                      )}
                    </div>

                    {/* BOUTON MODIFIÉ */}
                    <button
                      onClick={() => navigate(`/enseignant/appel/${course.id_cours}/mode`)}
                      className="w-full mt-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-all shadow-md hover:shadow-lg"
                    >
                      Faire l'appel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TeacherHome;
