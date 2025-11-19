import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";


export default function AppelReview() {
  const { idAppel } = useParams(); // récupère :idAppel dans l’URL

  const [etudiants, setEtudiants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Charger récap depuis la BDD
  useEffect(() => {
    async function load() {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(`http://localhost:3000/api/appel/${idAppel}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const data = await res.json();

        if (res.ok && data.data) {
          setEtudiants(data.data.etudiants || []);
        } else {
          setEtudiants([]);
        }

      } catch (e) {
        console.error("Erreur chargement recap", e);
        setEtudiants([]);
      }

      setLoading(false);
    }

    load();
  }, [idAppel]);

  if (loading)
    return <p className="text-center mt-10 text-gray-500">Chargement…</p>;

  if (etudiants.length === 0)
    return (
      <p className="text-center mt-10 text-gray-500 text-lg">
        Aucun récapitulatif à afficher.
      </p>
    );

  // Séparation
  const presents = etudiants.filter(e => e.presence === "present");
  const retards = etudiants.filter(e => e.presence === "retard");
  const absents = etudiants.filter(e => e.presence === "absent");

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-10">
        Récapitulatif de l'appel
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Présents */}
        <div className="bg-green-50 p-6 rounded-xl shadow border border-green-200">
          <h2 className="text-xl font-semibold text-green-800 mb-4">
            ✔ Présents 
            <span className="ml-2 text-sm bg-green-200 text-green-800 px-2 py-1 rounded-full">
              {presents.length}
            </span>
          </h2>

          <ul className="space-y-2">
            {presents.map(e => (
              <li key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm">
                {e.prenom} {e.nom}
              </li>
            ))}
          </ul>
        </div>

        {/* Retards */}
        <div className="bg-blue-50 p-6 rounded-xl shadow border border-blue-200">
          <h2 className="text-xl font-semibold text-blue-800 mb-4">
            ⏱ Retardataires 
            <span className="ml-2 text-sm bg-blue-200 text-blue-800 px-2 py-1 rounded-full">
              {retards.length}
            </span>
          </h2>

          <ul className="space-y-2">
            {retards.map(e => (
              <li key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm">
                {e.prenom} {e.nom}
              </li>
            ))}
          </ul>
        </div>

        {/* Absents */}
        <div className="bg-red-50 p-6 rounded-xl shadow border border-red-200">
          <h2 className="text-xl font-semibold text-red-800 mb-4">
            ❌ Absents 
            <span className="ml-2 text-sm bg-red-200 text-red-800 px-2 py-1 rounded-full">
              {absents.length}
            </span>
          </h2>

          <ul className="space-y-2">
            {absents.map(e => (
              <li key={e.id_etudiant} className="p-3 bg-white rounded-lg shadow-sm">
                {e.prenom} {e.nom}
              </li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  );
}