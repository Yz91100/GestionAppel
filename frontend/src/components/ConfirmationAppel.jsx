import { useNavigate, useParams } from "react-router-dom";
import { API_URL } from "../services/api";

export default function ConfirmationAppel() {
  const { idAppel } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // Quand on clique sur CONFIRMER
  function confirmerValidation() {
    fetch(`${API_URL}/appel/${idAppel}/valider`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      // pas besoin d’envoyer les présences ici
      // seulement si ton front change la logique
      body: JSON.stringify({ presences: [] })
    })
    .then(res => res.json())
    .then(data => {
      alert("Appel validé définitivement !");
      navigate(`/appel/${idAppel}/recap`);
    })
    .catch(() => alert("Erreur lors de la validation."));
  }

  return (
    <div style={{ padding: "20px" }}>
      <h2>Confirmation</h2>
      <p>Voulez-vous vraiment valider cet appel ?</p>

      <button 
        onClick={confirmerValidation} 
        style={{ 
          background: "red", 
          color: "white", 
          padding: "10px",
          marginRight: "10px"
        }}>
        Confirmer
      </button>

      <button 
        onClick={() => navigate(-1)} 
        style={{ padding: "10px" }}>
        Annuler
      </button>
    </div>
  );
}
