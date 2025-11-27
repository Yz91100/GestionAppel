import { useNavigate, useLocation } from 'react-router-dom';

export default function BackButton({ className = '', homeOnly = false }) {
  const navigate = useNavigate();
  const location = useLocation();

  const goToHome = () => {
    const user = localStorage.getItem('user');
    if (user) {
      try {
        const userData = JSON.parse(user);
        if (userData.role === 'scolarite') {
          navigate('/scolarite', { replace: true });
        } else if (userData.role === 'enseignant') {
          navigate('/enseignant', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      } catch {
        navigate('/', { replace: true });
      }
    } else {
      navigate('/login', { replace: true });
    }
  };

  const handleBackClick = () => {
    // Si homeOnly = true, toujours rediriger à l'accueil
    if (homeOnly) {
      goToHome();
      return;
    }

    // Vérifier si on est sur une page de détail (contient un ID dans l'URL)
    const currentPath = location.pathname;
    const user = localStorage.getItem('user');
    
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }

    try {
      const userData = JSON.parse(user);
      const role = userData.role;

      // Pages où on doit retourner à l'accueil du rôle plutôt qu'utiliser l'historique
      const shouldGoHome = 
        // Scolarité - pages de détail
        (role === 'scolarite' && currentPath.includes('/scolarite/etudiant/')) ||
        (role === 'scolarite' && currentPath.includes('/scolarite/appel/')) ||
        (role === 'scolarite' && currentPath === '/scolarite/users') ||
        // Enseignant - pages de détail
        (role === 'enseignant' && currentPath.includes('/enseignant/appel/')) ||
        (role === 'enseignant' && currentPath.includes('/enseignant/historique'));

      if (shouldGoHome) {
        goToHome();
      } else if (window.history.length > 2) {
        // Vérifier que la page précédente n'est pas le login
        const referrer = document.referrer;
        if (referrer && (referrer.includes('/login') || referrer.includes('/forgot-password'))) {
          goToHome();
        } else {
          navigate(-1);
        }
      } else {
        goToHome();
      }
    } catch {
      goToHome();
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
