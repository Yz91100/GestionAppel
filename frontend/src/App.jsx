import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import EnseignantHome from './pages/EnseignantHome';
import ScolariteHome from './pages/ScolariteHome';
import EtudiantDetails from './pages/EtudiantDetails';
import AppelEdit from './pages/AppelEdit';
import AbsencesFilter from './components/AbsencesFilter';
import UserManagement from './components/UserManagement';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/enseignant" element={<EnseignantHome />} />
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