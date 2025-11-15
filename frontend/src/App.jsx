import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login";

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
  return (
    <Router>
      <Routes>
        {/* Connexion */}
        <Route path="/" element={<Login />} />

        {/* Auth */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Enseignant */}
        <Route path="/enseignant" element={<TeacherHome />} />
        <Route path="/enseignant/appel/:id" element={<AppelEnseignant />} />

        {/* Scolarité */}
        <Route path="/scolarite" element={<ScolariteHome />} />
        <Route path="/scolarite/etudiant/:id" element={<EtudiantDetails />} />
        <Route path="/scolarite/appel/:id/edit" element={<AppelEdit />} />
        <Route path="/scolarite/absences-filter" element={<AbsencesFilter />} />
        <Route path="/scolarite/users" element={<UserManagement />} />
      </Routes>
    </Router>
  );
}

export default App;
