
import Header from "../components/Header";
import CourseCard from "../components/CourseCard";

function TeacherHome() {
  return (
    // wrapper qui centre verticalement et horizontalement
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
      }}
    >
      {/* zone fixe centrée */}
      <div style={{ maxWidth: "900px", width: "100%" }}>
        <Header />

        {/* conteneur principal */}
        <main style={{ padding: "40px", textAlign: "center" }}>
          <h1 style={{ marginBottom: "30px" }}>Accueil Enseignant</h1>

          <h2 style={{ marginBottom: "15px" }}>Cours actuel</h2>

          <CourseCard
            matiere="Probabilités et Statistiques"
            salle="A110"
            groupe="FISE 1A"
            buttonLabel="Faire l'appel"
          />

          <div style={{ height: "30px" }}></div>

          <h2 style={{ marginBottom: "15px" }}>Cours suivant</h2>

          <CourseCard
            matiere="Estimation"
            salle="J210"
            groupe="FISE 2B"
            buttonLabel="Cours suivant"
          />
        </main>
      </div>
    </div>
  );
}

export default TeacherHome;

