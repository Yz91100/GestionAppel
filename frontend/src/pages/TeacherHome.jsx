import Header from "../components/Header";
import CourseCard from "../components/CourseCard";
import { getCurrentUser } from "../services/authService";
import { useNavigate } from "react-router-dom";

function TeacherHome() {
  const user = getCurrentUser();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* HEADER moderne */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard Enseignant</h1>
            <p className="text-sm text-gray-600">
              Bonjour {user?.prenom} {user?.nom}
            </p>
          </div>

          <button
            onClick={() => navigate("/")}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Déconnexion
          </button>
        </div>
      </div>

      {/* CONTENU */}
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">

        {/* Cours actuel */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Cours actuel</h2>

          <CourseCard
            idCours={1}
            matiere="Probabilités et Statistiques"
            salle="A110"
            groupe="FISE 1A"
            buttonLabel="Faire l'appel"
          />
        </div>

        {/* Cours suivant */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Cours suivant</h2>

          <CourseCard
            idCours={2}
            matiere="Estimation"
            salle="J210"
            groupe="FISE 2B"
            buttonLabel="Cours suivants"
          />
        </div>
      </div>
    </div>
  );
}

export default TeacherHome;

