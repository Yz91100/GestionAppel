import { useNavigate } from "react-router-dom";

function CourseCard({ matiere, salle, groupe, buttonLabel }) {
  const navigate = useNavigate();

  return (
    <div style={{
      backgroundColor: "#e5e7eb",
      padding: "25px",
      borderRadius: "12px",
      textAlign: "center",
      marginBottom: "25px",
      boxShadow: "0 2px 6px rgba(0,0,0,0.1)"
    }}>
      <h2>{matiere}</h2>
      <p>Salle : {salle}</p>
      <p>Groupe : {groupe}</p>

      <button
        onClick={() => navigate("/appel")}
        style={{
          marginTop: "18px",
          padding: "10px 25px",
          backgroundColor: buttonLabel === "Faire l'appel" ? "#dc2626" : "white",
          color: buttonLabel === "Faire l'appel" ? "white" : "black",
          border: "2px solid black",
          borderRadius: "8px",
          fontSize: "16px",
          cursor: "pointer",
          fontWeight: "bold"
        }}
      >
        {buttonLabel}
      </button>
    </div>
  );
}

export default CourseCard;

