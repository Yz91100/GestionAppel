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
    <Router>
      <Routes>
        {/* Connexion - pas de header */}
        <Route path="/login" element={<Login />} />
        <Route path="/" element={user ? <Navigate to={`/${user.role}`} /> : <Navigate to="/login" />} />

        {/* Auth */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Enseignant */}
        {user?.role === 'enseignant' && (
          <>
            <Route path="/enseignant" element={<ProtectedLayout component={TeacherHome} />} />
            <Route path="/enseignant/appel/:id" element={<ProtectedLayout component={AppelEnseignant} />} />
          </>
        )}

        {/* Scolarité */}
        {user?.role === 'scolarite' && (
          <>
            <Route path="/scolarite" element={<ProtectedLayout component={ScolariteHome} />} />
            <Route path="/scolarite/etudiant/:id" element={<ProtectedLayout component={EtudiantDetails} />} />
            <Route path="/scolarite/appel/:id/edit" element={<ProtectedLayout component={AppelEdit} />} />
            <Route path="/scolarite/absences-filter" element={<ProtectedLayout component={AbsencesFilter} />} />
            <Route path="/scolarite/users" element={<ProtectedLayout component={UserManagement} />} />
          </>
        )}

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
