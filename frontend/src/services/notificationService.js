// Service de gestion des notifications pour les cours

/**
 * Demander la permission pour les notifications
 */
export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) {
    console.log("Ce navigateur ne supporte pas les notifications");
    return false;
  }

  if (Notification.permission === "granted") {
    return true;
  }

  if (Notification.permission !== "denied") {
    const permission = await Notification.requestPermission();
    return permission === "granted";
  }

  return false;
};

/**
 * Vérifier et envoyer les notifications pour les cours à venir
 */
export const checkAndNotifyUpcomingCourses = (courses) => {
  if (!courses || courses.length === 0) return;

  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
  const notifiedKey = "notified_courses_today";

  // Récupérer les cours déjà notifiés aujourd'hui
  const notifiedToday = JSON.parse(localStorage.getItem(notifiedKey) || "[]");

  courses.forEach((course) => {
    // Vérifier si ce cours a déjà été notifié aujourd'hui
    if (notifiedToday.includes(course.id_cours)) {
      return;
    }

    // Convertir heure_debut en minutes
    const [courseHour, courseMinute] = course.heure_debut
      .split(":")
      .map(Number);
    const courseTimeInMinutes = courseHour * 60 + courseMinute;

    // Obtenir le temps actuel en minutes
    const [currentHour, currentMinute] = currentTime.split(":").map(Number);
    const currentTimeInMinutes = currentHour * 60 + currentMinute;

    // Calculer la différence
    const diffMinutes = courseTimeInMinutes - currentTimeInMinutes;

    // Envoyer notif si le cours est dans 30 minutes (±2 minutes de tolérance)
    if (diffMinutes >= 28 && diffMinutes <= 32) {
      sendNotification(course);

      // Marquer comme notifié
      notifiedToday.push(course.id_cours);
      localStorage.setItem(notifiedKey, JSON.stringify(notifiedToday));
    }
  });

  // Réinitialiser le localStorage à minuit
  const lastResetKey = "last_notification_reset";
  const lastReset = localStorage.getItem(lastResetKey);
  const today = new Date().toDateString();

  if (lastReset !== today) {
    localStorage.setItem(notifiedKey, "[]");
    localStorage.setItem(lastResetKey, today);
  }
};

/**
 * Envoyer une notification navigateur
 */
const sendNotification = (course) => {
  if (Notification.permission === "granted") {
    const notificationTitle = `Cours : ${course.nom_cours || "Cours"}`;
    const notificationOptions = {
      body: `Votre cours commence à ${course.heure_debut}`,
      icon: "/notification-icon.png",
      tag: `course-${course.id_cours}`,
      requireInteraction: true,
    };

    new Notification(notificationTitle, notificationOptions);
    console.log(`Notification envoyée pour le cours ${course.id_cours}`);
  }
};

/**
 * Basculer les notifications on/off
 */
export const toggleNotifications = (enabled) => {
  localStorage.setItem("notifications_enabled", enabled ? "true" : "false");
};

/**
 * Vérifier si les notifications sont activées
 */
export const areNotificationsEnabled = () => {
  return localStorage.getItem("notifications_enabled") === "true";
};

/**
 * Nettoyer les anciennes notifications
 */
export const cleanupOldNotifications = () => {
  const lastResetKey = "last_notification_reset";
  const notifiedKey = "notified_courses_today";
  const lastReset = localStorage.getItem(lastResetKey);
  const today = new Date().toDateString();

  if (lastReset !== today) {
    localStorage.setItem(notifiedKey, "[]");
    localStorage.setItem(lastResetKey, today);
  }
};
