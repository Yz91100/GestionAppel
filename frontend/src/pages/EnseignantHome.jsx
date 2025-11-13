import { useNavigate } from 'react-router-dom';
import { logout, getCurrentUser } from '../services/authService';

function EnseignantHome() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={styles.container}>
      <h1>Bienvenue Enseignant</h1>
      <p>Bonjour {user?.prenom} {user?.nom}</p>
      <p>Vous êtes connecté en tant qu'enseignant.</p>
      <button onClick={handleLogout} style={styles.button}>
        Se déconnecter
      </button>
    </div>
  );
}

const styles = {
  container: {
    padding: '40px',
    textAlign: 'center'
  },
  button: {
    marginTop: '20px',
    padding: '12px 24px',
    backgroundColor: '#646cff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  }
};

export default EnseignantHome;