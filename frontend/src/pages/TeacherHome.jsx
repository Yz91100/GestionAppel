
import Header from "../components/Header";
import CourseCard from "../components/CourseCard";

function TeacherHome() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-6 bg-gray-50">
      <div className="w-full max-w-4xl">
        <Header />

        <main className="text-center py-10">
          {/* Titre principal */}
          <h1 className="text-3xl font-bold mb-10 text-gray-800">
            Accueil Enseignant
          </h1>

          {/* Cours actuel */}
          <h2 className="text-xl font-semibold text-gray-700 mb-4">
            Cours actuel
          </h2>

          <CourseCard
            idCours={1}
            matiere="Probabilités et Statistiques"
            salle="A110"
            groupe="FISE 1A"
            buttonLabel="Faire l'appel"
          />

          <div className="h-10" />

          {/* Cours suivant */}
          <h2 className="text-xl font-semibold text-gray-700 mb-4">
            Cours suivant
          </h2>

          <CourseCard
            idCours={2}
            matiere="Estimation"
            salle="J210"
            groupe="FISE 2B"
            buttonLabel="Cours suivants"
          />
        </main>
      </div>
    </div>
  );
}

export default TeacherHome;
