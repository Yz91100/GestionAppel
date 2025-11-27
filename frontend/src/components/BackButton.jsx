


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

    
    const currentPath = location.pathname;
    const user = localStorage.getItem('user');
    
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }

    try {
      const userData = JSON.parse(user);
      const role = userData.role;

      
      const isRootPage = 
        currentPath === '/scolarite' ||
        currentPath === '/enseignant' ||
        currentPath === '/' ||
        currentPath === '/admin';

      
      if (isRootPage) {
        goToHome();
        return;
      }

      
      navigate(-1);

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




