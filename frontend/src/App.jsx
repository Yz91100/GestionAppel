import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import ScolariteHome from './pages/ScolariteHome';
import EtudiantDetails from './pages/EtudiantDetails';
import AppelEdit from './pages/AppelEdit';
import AppelEnseignant from './pages/AppelEnseignant.jsx';
import TeacherHome from './pages/TeacherHome';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/enseignant" element={<TeacherHome />} />
        <Route path="/scolarite" element={<ScolariteHome />} />
        <Route path="/scolarite/etudiant/:id" element={<EtudiantDetails />} />
        <Route path="/scolarite/appel/:id/edit" element={<AppelEdit />} />
        <Route path="/enseignant/appel/:id" element={<AppelEnseignant />} />
        
      </Routes>
    </Router>
  );
}

export default App;