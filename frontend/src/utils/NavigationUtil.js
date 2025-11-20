/**
 * Utilitaire de navigation pour gérer l'historique du navigateur
 * Permet une navigation fluide et intuitive via le bouton retour du navigateur
 */

export class NavigationUtil {
  /**
   * Fonction centralisée pour revenir à la page précédente
   * Si pas d'historique, redirige vers la page d'accueil
   * @param {Function} navigate - La fonction navigate de React Router
   */
  static navigateBack(navigate) {
    // Vérifier s'il y a un historique disponible
    // Si l'historique est vide, on redirige vers l'accueil
    if (window.history.length <= 1) {
      // Pas d'historique, rediriger vers l'accueil
      const user = JSON.parse(localStorage.getItem('user') || 'null');
      if (user?.role === 'enseignant') {
        navigate('/enseignant', { replace: true });
      } else if (user?.role === 'scolarite') {
        navigate('/scolarite', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } else {
      // Il y a un historique, revenir à la page précédente
      navigate(-1);
    }
  }

  /**
   * Revenir à la page précédente
   * @param {Function} navigate - La fonction navigate de React Router
   */
  static goBack(navigate) {
    navigate(-1);
  }

  /**
   * Aller à une page spécifique
   * @param {Function} navigate - La fonction navigate de React Router
   * @param {string} path - Le chemin de la page
   */
  static goTo(navigate, path) {
    navigate(path);
  }

  /**
   * Remplacer l'historique (sans ajouter d'entrée)
   * Utile pour les redirections après une action
   * @param {Function} navigate - La fonction navigate de React Router
   * @param {string} path - Le chemin de la page
   */
  static replace(navigate, path) {
    navigate(path, { replace: true });
  }

  /**
   * Ajouter un listener sur le bouton retour du navigateur
   * @param {Function} callback - Fonction à appeler quand on clique sur retour
   */
  static onBackButton(callback) {
    const handlePopState = () => {
      callback();
    };

    window.addEventListener('popstate', handlePopState);

    // Retourner une fonction de nettoyage
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }

  /**
   * Empêcher le retour en arrière
   * @param {Function} navigate - La fonction navigate de React Router
   */
  static disableGoBack(navigate) {
    // Ajouter une entrée factice à l'historique pour empêcher le retour
    window.history.pushState(null, null, window.location.href);
    
    const handlePopState = () => {
      window.history.pushState(null, null, window.location.href);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }

  /**
   * Obtenir l'URL précédente (si disponible)
   */
  static getPreviousPath() {
    return document.referrer;
  }
}

export default NavigationUtil;
