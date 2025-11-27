import { useEffect, useState } from "react";
import { getCoursWithAppelByEnseignant } from "../services/enseignantService";
import { useNavigate } from "react-router-dom";
import { History, Bell, BellOff } from "lucide-react";
import {
  requestNotificationPermission,
  areNotificationsEnabled,
  toggleNotifications,
  checkAndNotifyUpcomingCourses,
  cleanupOldNotifications,
} from "../services/notificationService";

function EnseignantHome() {
  const [cours, setCours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationCheckInterval, setNotificationCheckInterval] = useState(null);
  const NOTIF_CHECK_INTERVAL =
    Number(import.meta.env.VITE_NOTIF_CHECK_INTERVAL_MS) || 60000;

  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));
  const idEnseignant = user?.id_utilisateur;

  const today = new Date().toISOString().split("T")[0];

  const getDateOffset = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split("T")[0];
  };

  const tomorrow = getDateOffset(1);

  // Charger les cours
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        let data = await getCoursWithAppelByEnseignant(idEnseignant);

        // normalisation date PostgreSQL
        data = data.map((c) => ({
          ...c,
          date_cours: c.date_cours?.split("T")[0],
        }));

        // tri par date
        data.sort((a, b) => new Date(a.date_cours) - new Date(b.date_cours));

        setCours(data);
      } catch (e) {
        console.error("Erreur chargement cours", e);
        setCours([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [idEnseignant]);

  // Initialiser les notifications à la première visite
  useEffect(() => {
    const initializeNotifications = async () => {
      // Demander la permission et initialiser l'état
      const permission = await requestNotificationPermission();
      setNotificationsEnabled(areNotificationsEnabled());

      // Nettoyer les anciennes notifications
      cleanupOldNotifications();

      // Vérifier immédiatement les cours à venir
      if (cours.length > 0) {
        const todaysCourses = cours.filter(
          (c) => c.date_cours === today
        );
        checkAndNotifyUpcomingCourses(todaysCourses);
      }
    };

    initializeNotifications();
  }, []);

  // Mettre en place un interval de vérification toutes les 1 minute (pour le test - change à 1h30 en prod)
  useEffect(() => {
    if (notificationsEnabled && cours.length > 0) {
      const todaysCourses = cours.filter(
        (c) => c.date_cours === today
      );

      // Vérifier immédiatement
      checkAndNotifyUpcomingCourses(todaysCourses);

      
      const interval = setInterval(() => {
        checkAndNotifyUpcomingCourses(todaysCourses);
      }, NOTIF_CHECK_INTERVAL);
      setNotificationCheckInterval(interval);

      return () => clearInterval(interval);
    }
  }, [notificationsEnabled, cours, today]);

  // Gérer l'activation/désactivation des notifications
  const handleToggleNotifications = async () => {
    if (!notificationsEnabled) {
      // Demander la permission si pas encore fait
      const permission = await requestNotificationPermission();
      if (permission) {
        toggleNotifications(true);
        setNotificationsEnabled(true);
      }
    } else {
      toggleNotifications(false);
      setNotificationsEnabled(false);
      if (notificationCheckInterval) {
        clearInterval(notificationCheckInterval);
      }
    }
  };

  // COURSES DU JOUR
  const coursToday = cours.filter((c) => c.date_cours === today);

  // COURSES DEMAIN
  const coursTomorrow = cours.filter((c) => c.date_cours === tomorrow);

  // ✅ APPELS EXPIRÉS DE CET ENSEIGNANT
  const appelsExpires = cours.filter(
    (c) => c.appel_statut === "expire"
  );

  // COURSES FUTURS (semaine)
  const upcomingWeek = cours.filter((c) => {
    const cDate = new Date(c.date_cours);
    const today = new Date();

    // normaliser
    cDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    // calculer début de semaine (lundi)
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1);

    // calculer fin de semaine (dimanche)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    return (
      cDate >= startOfWeek &&
      cDate <= endOfWeek &&
      cDate >= today
    );
  });

  // Carte d'un cours
  const renderCoursCard = (course) => (
    <div
      key={course.id_cours}
      className="p-4 bg-white rounded-xl shadow border flex justify-between items-center"
    >
      <div>
        <h3 className="text-lg font-bold text-gray-800">{course.nom_cours}</h3>

        <p className="text-gray-600 mt-1">
          {course.heure_debut} - {course.heure_fin}
        </p>

        <p className="text-gray-600">
          {course.date_cours}
        </p>

        <p className="text-gray-600">
          Groupe : {course.nom_groupe}
        </p>

        <p className="text-gray-600">
          Salle : {course.id_salle ?? "Non spécifiée"}
        </p>
      </div>

      {/* BOUTONS SELON STATUT */}
{course.date_cours === today && (
  course.appel_statut === "expire" ? (
  <button
    onClick={() => navigate(`/enseignant/appel/${course.id_cours}/mode`)}
    className="ml-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
  >
    Régulariser l'appel
  </button>
) : course.appel_statut === "valide" ? (

          /* 👉 BOUTON SI APPEL VALIDÉ */
          <button
            onClick={async () => {
              try {
                const token = localStorage.getItem("token");

                const res = await fetch(
                  `http://localhost:3000/api/appel/${course.id_appel}`,
                  { headers: { Authorization: `Bearer ${token}` } }
                );

                const data = await res.json();

                if (!res.ok) {
                  alert("Erreur lors du chargement du récapitulatif");
                  return;
                }

                navigate(`/enseignant/appel/${course.id_appel}/review`, {
                  state: { appel: data.data }
                });
              } catch (err) {
                alert("Erreur serveur : impossible de charger le récapitulatif");
              }
            }}
            className="ml-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Voir récapitulatif
          </button>

        ) : (

          /* 👉 BOUTON FAIRE L’APPEL */
          <button
            onClick={() => navigate(`/enseignant/appel/${course.id_cours}/mode`)}
            className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Faire l'appel
          </button>

        )
      )}
    </div>
  );

  if (loading)
    return <p className="text-center p-10">Chargement...</p>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-10">

        {/* HEADER AVEC TITRE ET BOUTONS */}
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">
            Bonjour {user?.prenom} 👋
          </h1>
          <div className="flex gap-3">
            {/* Bouton notifications */}
            <button
              onClick={handleToggleNotifications}
              className={`px-4 py-3 rounded-lg transition shadow flex items-center gap-2 ${notificationsEnabled
                  ? "bg-yellow-400 text-white hover:bg-yellow-500"
                  : "bg-gray-300 text-gray-600 hover:bg-gray-400"
                }`}
              title={
                notificationsEnabled
                  ? "Désactiver les notifications"
                  : "Activer les notifications"
              }
            >
              {notificationsEnabled ? (
                <>
                  <Bell size={20} />
                  Notifs activées
                </>
              ) : (
                <>
                  <BellOff size={20} />
                  Notifs désactivées
                </>
              )}
            </button>

            {/* Bouton historique */}
            <button
              onClick={() => navigate("/enseignant/historique")}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow flex items-center gap-2"
            >
              Historique des appels
              <History size={20} />
            </button>
          </div>
        </div>




        {/* ================= */}
        {/* SECTION APPELS EXPIRÉS */}
        {/* ================= */}
        {appelsExpires.length > 0 && (
          <div className="bg-red-50 border border-red-300 rounded-xl p-4">
            <h2 className="text-xl font-bold text-red-700 mb-3">
              ⚠️ Appels expirés non validés
            </h2>

            <div className="space-y-3">
              {appelsExpires.map((course) => (
                <div
                  key={course.id_cours}
                  onClick={() =>
                    navigate(`/enseignant/appel/${course.id_cours}/mode`)
                  }
                  className="p-4 bg-white rounded-xl shadow border cursor-pointer hover:bg-red-100 transition"
                >
                  <h3 className="text-lg font-bold text-gray-800">
                    {course.nom_cours}
                  </h3>

                  <p className="text-gray-600 mt-1">
                    ⏰ {course.heure_debut} → {course.heure_fin}
                  </p>

                  <p className="text-gray-600">
                    📅 {course.date_cours}
                  </p>

                  <p className="text-gray-600">
                    👥 Groupe : {course.nom_groupe}
                  </p>

                  <p className="text-xs font-bold text-red-600 mt-1">
                    Statut : EXPIRÉ — Cliquer pour régulariser
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* ================= */}
        {/* SECTION COURS DU JOUR */}
        {/* ================= */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            Cours aujourd'hui
          </h2>

          {coursToday.length === 0 ? (
            <p className="text-gray-600">Aucun cours aujourd'hui.</p>
          ) : (
            <div className="space-y-3">{coursToday.map(renderCoursCard)}</div>
          )}
        </div>

        {/* ================= */}
        {/* SECTION DEMAIN */}
        {/* ================= */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-3">
            Cours demain
          </h2>

          {coursTomorrow.length === 0 ? (
            <p className="text-gray-600">Aucun cours demain.</p>
          ) : (
            <div className="space-y-3">{coursTomorrow.map(renderCoursCard)}</div>
          )}
        </div>

        {/* ================= */}
        {/* SECTION SEMAINE */}
        {/* ================= */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-3">
            Cours de la semaine
          </h2>

          {upcomingWeek.length === 0 ? (
            <p className="text-gray-600">Aucun cours dans la semaine.</p>
          ) : (
            <div className="space-y-3">{upcomingWeek.map(renderCoursCard)}</div>
          )}
        </div>

      </div>
    </div>
  );
}

export default EnseignantHome;