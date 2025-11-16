import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Login from "./components/Login";
import Header from "./components/Header";

/* Pages Enseignant */
import TeacherHome from "./pages/TeacherHome";
import AppelEnseignant from "./pages/AppelEnseignant.jsx";

/* Pages Scolarité */
import ScolariteHome from "./pages/ScolariteHome";
import EtudiantDetails from "./pages/EtudiantDetails";
import AppelEdit from "./pages/AppelEdit";
import AbsencesFilter from "./components/AbsencesFilter";
import UserManagement from "./components/UserManagement";

/* Auth */
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import ChangerMotDePasse from "./pages/ChangerMotDePasse.jsx";


function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fonction pour mettre à jour le user depuis localStorage
  const updateUserFromStorage = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Erreur parsing user:', error);
        localStorage.removeItem('user');
        setUser(null);
      }
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    // Récupérer l'utilisateur du localStorage au chargement
    updateUserFromStorage();
    setLoading(false);

    // Écouter les changements du localStorage (depuis d'autres onglets)
    const handleStorageChange = () => {
      updateUserFromStorage();
      setRefreshKey(prev => prev + 1);
    };

    // Écouter les changements de user dans le même onglet
    const handleUserChange = () => {
      updateUserFromStorage();
      setRefreshKey(prev => prev + 1);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('user-changed', handleUserChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('user-changed', handleUserChange);
    };
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Chargement...</div>;
  }

  // Composant wrapper pour les pages avec Header
  const ProtectedLayout = ({ component: Component }) => (
    <>
      <Header user={user} />
      <div className="min-h-screen bg-gray-50">
        <Component />
      </div>
    </>
  );

  return (
    <Router key={refreshKey}>
      <Routes>
        {/* Connexion - pas de header */}
        <Route path="/login" element={<Login />} />
        <Route path="/" element={user ? <Navigate to={`/${user.role}`} /> : <Navigate to="/login" />} />

        {/* Auth */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        {/* Change password (enseignant + scolarité) */}
        <Route
          path="/changer-mot-de-passe"
          element={
            user?.role === "enseignant" || user?.role === "scolarite"
            ? <ProtectedLayout component={ChangerMotDePasse} />
            : <Navigate to="/login" />
          }
        />


        {/* Enseignant */}
        <Route path="/enseignant" element={user?.role === 'enseignant' ? <ProtectedLayout component={TeacherHome} /> : <Navigate to="/login" />} />
        <Route path="/enseignant/appel/:id" element={user?.role === 'enseignant' ? <ProtectedLayout component={AppelEnseignant} /> : <Navigate to="/login" />} />

        {/* Scolarité */}
        <Route path="/scolarite" element={user?.role === 'scolarite' ? <ProtectedLayout component={ScolariteHome} /> : <Navigate to="/login" />} />
        <Route path="/scolarite/etudiant/:id" element={user?.role === 'scolarite' ? <ProtectedLayout component={EtudiantDetails} /> : <Navigate to="/login" />} />
        <Route path="/scolarite/appel/:id/edit" element={user?.role === 'scolarite' ? <ProtectedLayout component={AppelEdit} /> : <Navigate to="/login" />} />
        <Route path="/scolarite/absences-filter" element={user?.role === 'scolarite' ? <ProtectedLayout component={AbsencesFilter} /> : <Navigate to="/login" />} />
        <Route path="/scolarite/users" element={user?.role === 'scolarite' ? <ProtectedLayout component={UserManagement} /> : <Navigate to="/login" />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
