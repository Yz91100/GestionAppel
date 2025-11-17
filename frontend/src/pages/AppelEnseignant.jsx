import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

function AppelEnseignant() {
  const { id } = useParams();

  const [etudiants, setEtudiants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Popup retard
  const [retardSelection, setRetardSelection] = useState(null);

  useEffect(() => {
    loadEtudiants();
  }, []);

  const loadEtudiants = async () => {
    setLoading(true);

    // Données fictives
    const fake = [
      { id_etudiant: 1, nom: "Snow", prenom: "Jon", presence: "none" },
      { id_etudiant: 2, nom: "Stark", prenom: "Arya", presence: "none" },
      { id_etudiant: 3, nom: "Lannister", prenom: "Tyrion", presence: "none" },
      { id_etudiant: 4, nom: "Tyrell", prenom: "Margaery", presence: "none" },
    ];

    setEtudiants(fake);
    setLoading(false);
  };

  const setPresent = (id) => {
    setEtudiants((prev) =>
      prev.map((e) =>
        e.id_etudiant === id
          ? { ...e, presence: "present", retardMinutes: 0 }
          : e
      )
    );
  };

  const setAbsent = (id) => {
    setEtudiants((prev) =>
      prev.map((e) =>
        e.id_etudiant === id
          ? { ...e, presence: "absent", retardMinutes: 0 }
          : e
      )
    );
  };

  const openRetardPopup = (id) => {
    setRetardSelection({ id_etudiant: id, selected: 5 });
  };

  const applyRetard = () => {
    setEtudiants((prev) =>
      prev.map((e) =>
        e.id_etudiant === retardSelection.id_etudiant
          ? {
              ...e,
              presence: "retard",
              retardMinutes: retardSelection.selected,
            }
          : e
      )
    );
    setRetardSelection(null);
  };

  const setEveryonePresent = () => {
    setEtudiants((prev) =>
      prev.map((e) => ({
        ...e,
        presence: "present",
        retardMinutes: 0,
      }))
    );
  };

  if (loading) return <p className="p-8">Chargement…</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto">

      <h1 className="text-3xl font-bold mb-6">Appel — Mode Liste</h1>

      {/* Bouton "tout le monde présent" */}
      <div className="flex justify-end mb-4">
        <button
          onClick={setEveryonePresent}
          className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 text-sm shadow-sm"
        >
          Tout le monde présent
        </button>
      </div>

      <div className="space-y-4">
        {etudiants.map((e) => (
          <div
            key={e.id_etudiant}
            className="flex justify-between items-center p-4 bg-white rounded-lg shadow"
          >
            <div>
              <p className="text-lg font-semibold">
                {e.prenom} {e.nom}
              </p>

              {e.presence === "retard" && (
                <p className="text-blue-600 text-sm">
                  Retard : {e.retardMinutes} min
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setPresent(e.id_etudiant)}
                className={`px-3 py-2 rounded ${
                  e.presence === "present"
                    ? "bg-green-600 text-white"
                    : "bg-green-100 text-green-800"
                }`}
              >
                Présent
              </button>

              <button
                onClick={() => openRetardPopup(e.id_etudiant)}
                className={`px-3 py-2 rounded ${
                  e.presence === "retard"
                    ? "bg-blue-600 text-white"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                Retard
              </button>

              <button
                onClick={() => setAbsent(e.id_etudiant)}
                className={`px-3 py-2 rounded ${
                  e.presence === "absent"
                    ? "bg-red-600 text-white"
                    : "bg-red-100 text-red-800"
                }`}
              >
                Absent
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Bouton ENREGISTRER */}
      <div className="flex justify-center mt-8">
        <button className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition">
          Enregistrer l'appel
        </button>
      </div>

      {/* Popup retard */}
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
                  selected: Number(e.target.value),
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

export default AppelEnseignant;
