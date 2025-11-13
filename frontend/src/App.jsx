import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import EnseignantHome from './pages/EnseignantHome';
import ScolariteHome from './pages/ScolariteHome';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/enseignant" element={<EnseignantHome />} />
        <Route path="/scolarite" element={<ScolariteHome />} />
      </Routes>
    </Router>
  );
}

export default App;