import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

function Header({ user }) {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    // Supprimer le token du localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('loginTime');
    
    // Redirection vers login
    navigate('/login', { replace: true });
    
    // Empêcher le retour en arrière
    window.history.pushState(null, null, window.location.href);
    window.onpopstate = () => {
      navigate('/login', { replace: true });
    };
  };

  const handleGoHome = () => {
    // Redirection vers l'accueil selon le rôle
    if (user?.role === 'enseignant') {
      navigate('/enseignant', { replace: true });
    } else if (user?.role === 'scolarite') {
      navigate('/scolarite', { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  };

  return (
    <header className="bg-white border-b border-gray-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        
        {/* Logo cliquable pour retour accueil */}
        <button
          onClick={handleGoHome}
          className="hover:opacity-80 transition-opacity cursor-pointer"
          title="Retour à l'accueil"
        >
          <img 
            src="/logo.png" 
            alt="Logo Telecom"
            className="h-12"
          />
        </button>

        {/* Section Profil et Déconnexion */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 
                       text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition font-medium"
          >
            <span className="text-sm">
              {user?.prenom} {user?.nom}
            </span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Menu Dropdown */}
          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200">
              <div className="px-4 py-3 border-b border-gray-200">
                <p className="text-sm font-semibold text-gray-800">
                  {user?.prenom} {user?.nom}
                </p>
                <p className="text-xs text-gray-500">{user?.role}</p>
                <p className="text-xs text-gray-500">{user?.login}</p>
              </div>
              
              <button
                onClick={() => navigate('/changer-mot-de-passe')}
                className="w-full text-left px-4 py-3 text-blue-600 hover:bg-blue-50 transition font-medium text-sm"
              >
                Changer mon mot de passe
              </button>


              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 transition font-medium text-sm"
              >
                Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
