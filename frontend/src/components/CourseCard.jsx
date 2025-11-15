import { useNavigate } from "react-router-dom";

function CourseCard({ idCours, matiere, salle, groupe, buttonLabel }) {
  const navigate = useNavigate();

  function handleClick() {
    if (buttonLabel === "Faire l'appel") {
      navigate(`/enseignant/appel/${idCours}`);
    } else {
      navigate("/enseignant");
    }
  }

  return (
    <div className="bg-gray-200 p-6 rounded-xl text-center shadow-md mb-6">
      <h2 className="text-xl font-bold">{matiere}</h2>
      <p>Salle : {salle}</p>
      <p>Groupe : {groupe}</p>

      <button
        onClick={handleClick}
        className={`mt-4 px-6 py-2 rounded-lg font-semibold transition border border-black
          ${
            buttonLabel === "Faire l'appel"
              ? "bg-red-600 hover:bg-red-700 text-white"   // Rouge doux
              : "bg-white hover:bg-gray-100"
          }
        `}
      >
        {buttonLabel}
      </button>
    </div>
  );
}

export default CourseCard;

