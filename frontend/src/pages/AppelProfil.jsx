import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function AppelProfil() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [etudiants, setEtudiants] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [retardSelection, setRetardSelection] = useState(null);

  useEffect(() => {
    const load = async () => {
      const fallback = [
        { id_etudiant: 1, nom: "Snow", prenom: "Jon", photo: null },
        { id_etudiant: 2, nom: "Stark", prenom: "Arya", photo: null },
        { id_etudiant: 3, nom: "Stark", prenom: "Sansa", photo: null },
        { id_etudiant: 4, nom: "Lannister", prenom: "Tyrion", photo: null }
      ].map((e) => ({
        ...e,
        presence: "none",
        retardMinutes: 0
      }));

      setEtudiants(fallback);
      setLoading(false);
    };

    load();
  }, []);

  if (loading || etudiants.length === 0)
    return <p className="p-10">Chargement…</p>;

  const current = etudiants[index];

  // === Compteurs ===
  const countPresent = etudiants.filter((e) => e.presence === "present").length;
  const countRetard = etudiants.filter((e) => e.presence === "retard").length;
  const countAbsent = etudiants.filter((e) => e.presence === "absent").length;

  // === Changer présence ===
  function setPresence(status) {
    if (status === "retard") {
      setRetardSelection({ id_etudiant: current.id_etudiant, selected: 5 });
      return;
    }

    setEtudiants((prev) =>
      prev.map((e, i) =>
        i === index ? { ...e, presence: status, retardMinutes: 0 } : e
      )
    );
  }

  // === Appliquer retard ===
  function applyRetard() {
    setEtudiants((prev) =>
      prev.map((e) =>
        e.id_etudiant === retardSelection.id_etudiant
          ? {
              ...e,
              presence: "retard",
              retardMinutes: retardSelection.selected
            }
          : e
      )
    );
    setRetardSelection(null);
  }

  // === Navigation ===
  function previous() {
    if (index > 0) setIndex(index - 1);
  }
  function next() {
    if (index < etudiants.length - 1) setIndex(index + 1);
  }

  return (
    <div className="max-w-xl mx-auto mt-12 px-4">

      {/* RETOUR */}
      <button
        onClick={() => navigate(`/enseignant/appel/${id}/mode`)}
        className="mb-4 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
      >
        ← Retour
      </button>

      {/* TITRE */}
      <h1 className="text-3xl font-bold mb-2 text-center">
        Appel — Étudiant {index + 1}/{etudiants.length}
      </h1>

      {/* === COMPTEUR PRESENCE — version plus légère === */}
      <div className="flex justify-center gap-4 mt-2 mb-6">

        <div className="px-3 py-1 rounded-full bg-green-50 border border-green-200 text-green-700 text-sm shadow-sm">
          Présents : <span className="font-semibold">{countPresent}</span>
        </div>

        <div className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-sm shadow-sm">
          Retards : <span className="font-semibold">{countRetard}</span>
        </div>

        <div className="px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-sm shadow-sm">
          Absents : <span className="font-semibold">{countAbsent}</span>
        </div>

      </div>

      {/* PHOTO + FLECHES */}
      <div className="relative flex items-center justify-center mb-6">

        <button
          onClick={previous}
          disabled={index === 0}
          className={`absolute left-0 p-3 rounded-full shadow bg-white hover:bg-gray-100 transition
            ${index === 0 ? "opacity-30 cursor-not-allowed" : ""}`}
        >
          ←
        </button>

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

        <button
          onClick={next}
          disabled={index === etudiants.length - 1}
          className={`absolute right-0 p-3 rounded-full shadow bg-white hover:bg-gray-100 transition
            ${index === etudiants.length - 1 ? "opacity-30 cursor-not-allowed" : ""}`}
        >
          →
        </button>
      </div>

      {/* NOM */}
      <p className="text-2xl font-semibold text-center mb-2">
        {current.prenom} {current.nom}
      </p>

      {/* RETARD */}
      {current.presence === "retard" && (
        <p className="text-center text-blue-600 mb-4">
          Retard : {current.retardMinutes} min
        </p>
      )}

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

      {/* ENREGISTRER */}
      <button className="w-full py-3 bg-black text-white rounded-xl hover:bg-gray-900 transition">
        Enregistrer l'appel
      </button>

      {/* POPUP RETARD */}
      {retardSelection && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg text-center w-80">
            <h3 className="text-xl font-semibold mb-4">Temps de retard</h3>

            <select
              className="w-full p-2 border rounded mb-4"
              value={retardSelection.selected}
              onChange={(e) =>
                setRetardSelection((prev) => ({
                  ...prev,
                  selected: Number(e.target.value)
                }))
              }
            >
              {[...Array(13)].map((_, i) => {
                const min = i * 5;
                if (min === 0) return null;
                return (
                  <option key={min} value={min}>
                    {min} min
                  </option>
                );
              })}
            </select>

            <div className="flex justify-between mt-4">
              <button
                onClick={() => setRetardSelection(null)}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
              >
                Annuler
              </button>

              <button
                onClick={applyRetard}
                className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white"
              >
                Valider
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default AppelProfil;
