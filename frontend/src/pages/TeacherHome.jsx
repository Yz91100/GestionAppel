import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCoursWithAppel } from '../services/enseignantService';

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
  try {
    setLoading(true);

    // Récupérer tous les cours de l'enseignant avec id_appel et statut (bulk)
    const data = await getCoursWithAppel(idEnseignant || user?.id_utilisateur);

    // normalisation des dates renvoyées par PostgreSQL
    // Normaliser et renommer champs pour compatibilité UI
    const normalized = (data || []).map(c => ({
      ...c,
      id_cours: c.id_cours,
      nom_cours: c.nom_cours || c.nom_matiere || 'Cours',
      nom_groupe: c.nom_groupe || c.groupe_nom || '',
      salle: c.salle || c.id_salle || 'Salle TBD',
      heure: c.heure || c.heure_debut ? `${c.heure_debut || ''} - ${c.heure_fin || ''}` : c.heure,
      date_cours: (c.date_cours || '').split('T')[0],
      id_appel: c.id_appel || null,
      appel_statut: c.appel_statut || null
    }));

    const base = normalized.length > 0 ? normalized : getDefaultCours();

    // Pour chaque cours, vérifier s'il existe déjà un appel (sans le créer)
    const token = localStorage.getItem('token');
    const enriched = await Promise.all(base.map(async (c) => {
      try {
        const res = await fetch(`http://localhost:5000/api/appel/exist/${c.id_cours}`, { headers: { Authorization: 'Bearer ' + token } });
        if (!res.ok) return { ...c, id_appel: null, appel_statut: null };
        const json = await res.json();
        if (json.id_appel) {
          // récupérer le statut
          const d = await fetch(`http://localhost:5000/api/appel/${json.id_appel}`, { headers: { Authorization: 'Bearer ' + token } });
          if (!d.ok) return { ...c, id_appel: json.id_appel, appel_statut: null };
          const dd = await d.json();
          return { ...c, id_appel: json.id_appel, appel_statut: dd?.data?.statut || null };
        }
        return { ...c, id_appel: null, appel_statut: null };
      } catch (err) {
        return { ...c, id_appel: null, appel_statut: null };
      }
    }));

    setCours(enriched);
    
  } catch (err) {
    console.error('Erreur chargement cours:', err);
    setCours(getDefaultCours());
  } finally {
    setLoading(false);
  }
};



  // Filtrer et regrouper les cours par statut d'appel
  const getGroupedCours = () => {
    let filtered = [];
    if (filterView === 'today') {
      filtered = cours.filter(c => c.date_cours === today);
    } else {
      const endOfWeek = new Date(today);
      endOfWeek.setDate(endOfWeek.getDate() + 7);
      const endOfWeekStr = endOfWeek.toISOString().split('T')[0];
      filtered = cours.filter(c => c.date_cours >= today && c.date_cours <= endOfWeekStr);
    }
    // Regroupement
    return {
      valide: filtered.filter(c => c.appel_statut === 'valide'),
      enCours: filtered.filter(c => c.appel_statut === 'en_cours'),
      pasAppel: filtered.filter(c => !c.appel_statut)
    };
  };

  const groupedCours = getGroupedCours();



  


  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">

        {/* Section regroupée par statut d'appel */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">📅 Cours ({filterView === 'today' ? "aujourd'hui" : "cette semaine"})</h2>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Chargement de vos cours...</p>
            </div>
          ) : (
            <>
              {/* Appel validé */}
              <h3 className="text-lg font-semibold text-green-700 mb-2 mt-4">Appel validé</h3>
              {groupedCours.valide.length === 0 ? (
                <div className="text-gray-500 mb-4">Aucun cours avec appel validé</div>
              ) : (
                <div className="flex gap-4 mb-6 flex-wrap">
                  {groupedCours.valide.map(course => (
                    <div key={course.id_cours} className="border rounded-lg p-5 w-80 bg-green-50 border-green-200">
                      <div className="space-y-3">
                        <h3 className="text-lg font-bold text-gray-800">{course.nom_cours}</h3>
                        <p className="text-sm text-gray-600">👥 <span className="font-semibold">{course.nom_groupe}</span></p>
                        <p className="text-sm text-gray-700">📍 <span className="font-semibold">{course.salle}</span></p>
                        {course.heure && <p className="text-sm text-gray-700">🕐 <span className="font-semibold">{course.heure}</span></p>}
                        <span className="px-2 py-1 rounded text-xs font-semibold bg-green-100 text-green-800">validé</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Appel en cours */}
              <h3 className="text-lg font-semibold text-yellow-700 mb-2 mt-4">Appel en cours</h3>
              {groupedCours.enCours.length === 0 ? (
                <div className="text-gray-500 mb-4">Aucun cours avec appel en cours</div>
              ) : (
                <div className="flex gap-4 mb-6 flex-wrap">
                  {groupedCours.enCours.map(course => (
                    <div key={course.id_cours} className="border rounded-lg p-5 w-80 bg-yellow-50 border-yellow-200">
                      <div className="space-y-3">
                        <h3 className="text-lg font-bold text-gray-800">{course.nom_cours}</h3>
                        <p className="text-sm text-gray-600">👥 <span className="font-semibold">{course.nom_groupe}</span></p>
                        <p className="text-sm text-gray-700">📍 <span className="font-semibold">{course.salle}</span></p>
                        {course.heure && <p className="text-sm text-gray-700">🕐 <span className="font-semibold">{course.heure}</span></p>}
                        <span className="px-2 py-1 rounded text-xs font-semibold bg-yellow-100 text-yellow-800">en cours</span>
                        <button
                          onClick={() => navigate(`/enseignant/appel/${course.id_cours}/mode`)}
                          className="mt-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold py-2 px-4 rounded-lg"
                        >Faire l'appel</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pas d'appel */}
              <h3 className="text-lg font-semibold text-gray-700 mb-2 mt-4">Pas d'appel effectué</h3>
              {groupedCours.pasAppel.length === 0 ? (
                <div className="text-gray-500 mb-4">Tous les cours ont un appel</div>
              ) : (
                <div className="flex gap-4 mb-6 flex-wrap">
                  {groupedCours.pasAppel.map(course => (
                    <div key={course.id_cours} className="border rounded-lg p-5 w-80 bg-blue-50 border-blue-200">
                      <div className="space-y-3">
                        <h3 className="text-lg font-bold text-gray-800">{course.nom_cours}</h3>
                        <p className="text-sm text-gray-600">👥 <span className="font-semibold">{course.nom_groupe}</span></p>
                        <p className="text-sm text-gray-700">📍 <span className="font-semibold">{course.salle}</span></p>
                        {course.heure && <p className="text-sm text-gray-700">🕐 <span className="font-semibold">{course.heure}</span></p>}
                        <span className="px-2 py-1 rounded text-xs font-semibold bg-gray-100 text-gray-800">pas d'appel</span>
                        <button
                          onClick={() => navigate(`/enseignant/appel/${course.id_cours}/mode`)}
                          className="mt-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold py-2 px-4 rounded-lg"
                        >Faire l'appel</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Section Vos cours supprimée car doublon avec la section regroupée par statut d'appel */}
      </div>
    </div>
  );
}

export default TeacherHome;
