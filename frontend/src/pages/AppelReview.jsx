import { useLocation, useNavigate } from "react-router-dom";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import BackButton from "../components/BackButton";

function AppelReview() {
const location = useLocation();
const navigate = useNavigate();
useNavigationHistory();

// On récupère l’objet envoyé depuis TeacherHome
const appel = location.state?.appel;

if (!appel) {
return (
<p className="text-center mt-10 text-gray-500 text-lg">
Aucun récapitulatif à afficher.
</p>
);
}

const presents = appel.etudiants.filter(e => e.presence === "present");
const retards = appel.etudiants.filter(e => e.presence === "retard");
const absents = appel.etudiants.filter(e => e.presence === "absent");

return (
<div className="max-w-7xl mx-auto p-6">
  <div className="mb-6">
    <BackButton fallbackPath="/enseignant" />
  </div>

<h1 className="text-3xl font-bold text-center mb-10">
Récapitulatif de l'appel (lecture seule)
</h1>

<div className="text-center text-gray-600 mb-6">
Cet appel a été <strong>validé</strong>.
Aucune modification n'est possible.
</div>

<div className="grid grid-cols-1 md:grid-cols-3 gap-6">

<div className="bg-green-50 p-6 rounded-xl shadow border border-green-200">
<h2 className="text-xl font-semibold text-green-800 mb-4">
✔ Présents ({presents.length})
</h2>
{presents.map(e => (
<div key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm">
{e.prenom} {e.nom}
</div>
))}
</div>

<div className="bg-blue-50 p-6 rounded-xl shadow border border-blue-200">
<h2 className="text-xl font-semibold text-blue-800 mb-4">
⏱ Retards ({retards.length})
</h2>
{retards.map(e => (
<div key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm">
{e.prenom} {e.nom}
</div>
))}
</div>

<div className="bg-red-50 p-6 rounded-xl shadow border border-red-200">
<h2 className="text-xl font-semibold text-red-800 mb-4">
❌ Absents ({absents.length})
</h2>
{absents.map(e => (
<div key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm">
{e.prenom} {e.nom}
</div>
))}
</div>

</div>

</div>
);
}

export default AppelReview;
