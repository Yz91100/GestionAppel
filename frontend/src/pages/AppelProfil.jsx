import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getAllEtudiants } from "../services/etudiantsService";

function AppelProfil() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [etudiants, setEtudiants] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const fallback = [
        { id_etudiant: 1, nom: "Snow", prenom: "Jon", presence: "none" },
        { id_etudiant: 2, nom: "Stark", prenom: "Arya", presence: "none" },
        { id_etudiant: 3, nom: "Stark", prenom: "Sansa", presence: "none" },
        { id_etudiant: 4, nom: "Lannister", prenom: "Tyrion", presence: "none" }
      ];

      try {
        const data = await getAllEtudiants();
        const formatted = data.map((e) => ({
          ...e,
          id_etudiant: e.id,
          presence: "none"
        }));
        setEtudiants(formatted.length ? formatted : fallback);
      } catch {
        setEtudiants(fallback);
      }

      setLoading(false);
    };

    load();
  }, []);

  if (loading || etudiants.length === 0)
    return <p className="p-10">Chargement…</p>;

  const current = etudiants[index];

  function setPresence(status) {
    setEtudiants((prev) =>
      prev.map((e, i) => (i === index ? { ...e, presence: status } : e))
    );
  }

  return (
    <div className="max-w-xl mx-auto mt-12 px-4">

      {/* RETOUR à gauche */}
      <button
        onClick={() => navigate(`/enseignant/appel/${id}/mode`)}
        className="mb-4 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
      >
        ← Retour
      </button>

      {/* TITRE */}
      <h1 className="text-3xl font-bold mb-6 text-center">
        Appel — Étudiant {index + 1}/{etudiants.length}
      </h1>

      {/* BLOC PHOTO + FLECHES */}
      <div className="relative flex items-center justify-center mb-6">

        {/* FLECHE GAUCHE */}
        <button
          onClick={() => setIndex(index - 1)}
          disabled={index === 0}
          className={`absolute left-0 p-3 rounded-full shadow bg-white hover:bg-gray-100 transition
            ${index === 0 ? "opacity-30 cursor-not-allowed" : ""}`}
        >
          ←
        </button>

        {/* CADRE PHOTO */}
        <div className="w-56 h-72 bg-gray-200 rounded-xl shadow-inner flex items-center justify-center overflow-hidden">
          {current.photo ? (
            <img
              src={current.photo}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-gray-500">Photo indisponible</span>
          )}
        </div>

        {/* FLECHE DROITE */}
        <button
          onClick={() => setIndex(index + 1)}
          disabled={index === etudiants.length - 1}
          className={`absolute right-0 p-3 rounded-full shadow bg-white hover:bg-gray-100 transition
            ${index === etudiants.length - 1 ? "opacity-30 cursor-not-allowed" : ""}`}
        >
          →
        </button>

      </div>

      {/* NOM */}
      <p className="text-2xl font-semibold text-center mb-6">
        {current.prenom} {current.nom}
      </p>

      {/* BOUTONS PRESENCE */}
      <div className="flex justify-center gap-4 mb-10">
        <button
          onClick={() => setPresence("present")}
          className={`px-6 py-3 rounded-lg font-bold transition ${
            current.presence === "present"
              ? "bg-green-600 text-white shadow"
              : "bg-green-100 text-green-800 hover:bg-green-200"
          }`}
        >
          Présent
        </button>

        <button
          onClick={() => setPresence("retard")}
          className={`px-6 py-3 rounded-lg font-bold transition ${
            current.presence === "retard"
              ? "bg-blue-600 text-white shadow"
              : "bg-blue-100 text-blue-800 hover:bg-blue-200"
          }`}
        >
          Retard
        </button>

        <button
          onClick={() => setPresence("absent")}
          className={`px-6 py-3 rounded-lg font-bold transition ${
            current.presence === "absent"
              ? "bg-red-600 text-white shadow"
              : "bg-red-100 text-red-800 hover:bg-red-200"
          }`}
        >
          Absent
        </button>
      </div>

      {/* BOUTON SAUVEGARDE */}
      <button className="w-full py-3 bg-black text-white rounded-xl hover:bg-gray-900 transition">
        Enregistrer l'appel
      </button>

    </div>
  );
}

export default AppelProfil;
