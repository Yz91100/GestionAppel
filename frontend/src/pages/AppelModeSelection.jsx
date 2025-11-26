import { useParams, useNavigate } from "react-router-dom";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import BackButton from "../components/BackButton";

function AppelModeSelection() {
  const { id } = useParams();
  const navigate = useNavigate();
  useNavigationHistory();

  return (
    <div className="max-w-3xl mx-auto mt-16 px-4">
      <div className="mb-6">
        <BackButton />
      </div>
      <h1 className="text-3xl font-bold text-center mb-10">
        Choisir le mode d'appel — Cours {id}
      </h1>

      <div className="space-y-6">

        {/* Mode Profil */}
        <button
          onClick={() => navigate(`/enseignant/appel/${id}/profil`)}
          className="w-full p-6 bg-white border rounded-xl shadow hover:shadow-md flex items-center gap-4"
        >
          <span className="text-4xl text-blue-600 font-bold">P</span>
          <div className="text-left">
            <h2 className="text-xl font-semibold">Mode Profil</h2>
            <p className="text-gray-600">
              Défilez étudiant par étudiant avec photo, et marquez P / R / A
            </p>
          </div>
        </button>

        {/* Mode Liste */}
        <button
          onClick={() => navigate(`/enseignant/appel/${id}`)}
          className="w-full p-6 bg-white border rounded-xl shadow hover:shadow-md flex items-center gap-4"
        >
          <span className="text-4xl text-blue-600 font-bold">L</span>
          <div className="text-left">
            <h2 className="text-xl font-semibold">Mode Liste</h2>
            <p className="text-gray-600">
              Voir la liste complète des étudiants et marquer P / R / A
            </p>
          </div>
        </button>

      </div>
    </div>
  );
}

export default AppelModeSelection;