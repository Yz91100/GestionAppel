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

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    // Récupérer l'utilisateur du localStorage au chargement
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Erreur parsing user:', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);

    // Écouter les changements du localStorage
    const handleStorageChange = () => {
      const updatedUser = localStorage.getItem('user');
      if (updatedUser) {
        try {
          setUser(JSON.parse(updatedUser));
          setRefreshKey(prev => prev + 1);
        } catch (error) {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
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
