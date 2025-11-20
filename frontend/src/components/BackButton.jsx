import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Composant BackButton réutilisable
 * Affiche un bouton "← Retour" qui navigue vers la page précédente
 */
export default function BackButton({ className = '', fallbackPath = null }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleClick = () => {
    // Si on a un fallback fourni, vérifier d'abord s'il y a de l'historique
    // Si oui, utiliser navigate(-1), sinon utiliser le fallback
    if (window.history.length > 1) {
      navigate(-1);
    } else if (fallbackPath) {
      navigate(fallbackPath);
    } else {
      // Dernier recours : aller à la page d'accueil selon le rôle
      const user = JSON.parse(localStorage.getItem('user') || 'null');
      if (user?.role === 'enseignant') {
        navigate('/enseignant');
      } else if (user?.role === 'scolarite') {
        navigate('/scolarite');
      } else {
        navigate('/login');
      }
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition flex items-center gap-2 ${className}`}
      title="Retour à la page précédente"
    >
      <span>←</span>
      <span>Retour</span>
    </button>
  );
}
