import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Hook personnalisé pour gérer la navigation
 * Initialise simplement React Router qui gère automatiquement l'historique
 */
export const useNavigationHistory = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return {
    goBack: () => navigate(-1),
    goTo: (path) => navigate(path),
    replace: (path) => navigate(path, { replace: true }),
    currentPath: location.pathname
  };
};

export default useNavigationHistory;
