import { useNavigate, useLocation } from 'react-router-dom';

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
