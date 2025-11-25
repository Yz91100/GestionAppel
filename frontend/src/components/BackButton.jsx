import { useNavigate } from 'react-router-dom';

export default function BackButton({ className = '', homeOnly = false }) {
  const navigate = useNavigate();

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
      navigate('/', { replace: true });
    }
  };

  const handleBackClick = () => {
    // Si homeOnly = true, toujours rediriger à l'accueil
    if (homeOnly) {
      goToHome();
      return;
    }

    // Utiliser l'historique natif du navigateur
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      // Pas d'historique suffisant, rediriger à l'accueil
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
