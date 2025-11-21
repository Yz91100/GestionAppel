import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';

export default function BackButton({ className = '', homeOnly = false }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Tracker l'historique dans sessionStorage
  useEffect(() => {
    const history = JSON.parse(sessionStorage.getItem('navigationHistory') || '[]');
    
    // Si on n'a pas d'historique ou le dernier n'est pas le chemin actuel, on l'ajoute
    if (history.length === 0 || history[history.length - 1] !== location.pathname) {
      history.push(location.pathname);
      sessionStorage.setItem('navigationHistory', JSON.stringify(history));
    }
  }, [location.pathname]);

  const handleBackClick = () => {
    // Si homeOnly = true, toujours rediriger à l'accueil (comme le logo TSE)
    if (homeOnly) {
      const user = localStorage.getItem('user');
      if (user) {
        try {
          const userData = JSON.parse(user);
          if (userData.role === 'scolarite') {
            navigate('/scolarite');
          } else if (userData.role === 'enseignant') {
            navigate('/enseignant');
          } else {
            navigate('/');
          }
        } catch {
          navigate('/');
        }
      } else {
        navigate('/');
      }
      return;
    }

    // Sinon, utiliser l'historique tracké
    const history = JSON.parse(sessionStorage.getItem('navigationHistory') || '[]');
    
    if (history.length > 1) {
      // Retirer la page actuelle et aller à la précédente
      history.pop();
      const previousPath = history[history.length - 1];
      sessionStorage.setItem('navigationHistory', JSON.stringify(history));
      navigate(previousPath);
    } else {
      // Pas d'historique, rediriger à l'accueil
      const user = localStorage.getItem('user');
      if (user) {
        try {
          const userData = JSON.parse(user);
          if (userData.role === 'scolarite') {
            navigate('/scolarite');
          } else if (userData.role === 'enseignant') {
            navigate('/enseignant');
          } else {
            navigate('/');
          }
        } catch {
          navigate('/');
        }
      } else {
        navigate('/');
      }
    }
  };

  return (
    <button
      onClick={handleBackClick}
      className={`px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition flex items-center gap-2 ${className}`}
      title="Retour"
    >
      <span>←</span>
      <span>Retour</span>
    </button>
  );
}
