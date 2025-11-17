import { useState, useEffect } from "react";

function AppelEnseignant() {
  const [etudiants, setEtudiants] = useState([]);
  const [loading, setLoading] = useState(true);

  const [retardSelection, setRetardSelection] = useState(null);
  const [success, setSuccess] = useState("");

  // ==== COMPTEURS ====
  const [nbPresent, setNbPresent] = useState(0);
  const [nbRetard, setNbRetard] = useState(0);
  const [nbAbsent, setNbAbsent] = useState(0);

  // ===============================
  //  Chargement données fictives
  // ===============================
  useEffect(() => {
    const fake = [
      { id_etudiant: 1, nom: "Snow", prenom: "Jon", presence: "none", retardMinutes: 0 },
      { id_etudiant: 2, nom: "Stark", prenom: "Arya", presence: "none", retardMinutes: 0 },
      { id_etudiant: 3, nom: "Lannister", prenom: "Tyrion", presence: "none", retardMinutes: 0 },
      { id_etudiant: 4, nom: "Tyrell", prenom: "Margaery", presence: "none", retardMinutes: 0 },
    ];

    setEtudiants(fake);
    setLoading(false);
  }, []);

  // ===============================
  //  Mise à jour dynamique des compteurs
  // ===============================
  useEffect(() => {
    setNbPresent(etudiants.filter((e) => e.presence === "present").length);
    setNbRetard(etudiants.filter((e) => e.presence === "retard").length);
    setNbAbsent(etudiants.filter((e) => e.presence === "absent").length);
  }, [etudiants]);


  if (loading) return <p className="p-8">Chargement…</p>;

  // ===============================
  //   FONCTIONS
  // ===============================

  const setPresent = (id) => {
    setEtudiants(prev =>
      prev.map(e =>
        e.id_etudiant === id
          ? { ...e, presence: "present", retardMinutes: 0 }
          : e
      )
    );
  };

  const setAbsent = (id) => {
    setEtudiants(prev =>
      prev.map(e =>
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
    setEtudiants(prev =>
      prev.map(e =>
        e.id_etudiant === retardSelection.id_etudiant
          ? { ...e, presence: "retard", retardMinutes: retardSelection.selected }
          : e
      )
    );
    setRetardSelection(null);
  };

  const setEveryonePresent = () => {
    setEtudiants(prev =>
      prev.map(e => ({
        ...e,
        presence: "present",
        retardMinutes: 0,
      }))
    );
  };

  const enregistrerAppel = () => {
    setSuccess(
      `Appel enregistré | ${nbPresent} présents | ${nbRetard} retards | ${nbAbsent} absents`
    );
    setTimeout(() => setSuccess(""), 3500);
  };

  // ===============================
  //  RENDER
  // ===============================
  return (
    <div className="p-6 max-w-3xl mx-auto">

      <h1 className="text-3xl font-bold mb-6">Appel — Mode Liste</h1>

      {/* Message succès */}
      {success && (
        <div className="p-4 mb-4 bg-green-100 text-green-800 rounded-lg shadow">
          {success}
        </div>
      )}

      {/* COMPTEURS STYLE BADGES */}
      <div className="flex gap-4 mb-6 text-sm">

        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg shadow-sm">
          Présents : {nbPresent}
        </span>

        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg shadow-sm">
          Retards : {nbRetard}
        </span>

        <span className="px-3 py-1 bg-red-100 text-red-700 rounded-lg shadow-sm">
          Absents : {nbAbsent}
        </span>

      </div>

      {/* Bouton tout le monde présent */}
      <div className="flex justify-end mb-4">
        <button
          onClick={setEveryonePresent}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 shadow-sm text-sm"
        >
          Tout le monde présent
        </button>
      </div>

      {/* LISTE ÉTUDIANTS */}
      <div className="space-y-4">
        {etudiants.map((e) => (
          <div
            key={e.id_etudiant}
            className="flex justify-between items-center p-4 bg-white rounded-lg shadow"
          >
            <div>
              <p className="text-lg font-semibold">{e.prenom} {e.nom}</p>

              {e.presence === "retard" && (
                <p className="text-blue-600 text-sm">
                  Retard : {e.retardMinutes} min
                </p>
              )}
            </div>

            <div className="flex gap-3">

              {/* PRESENT */}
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

              {/* RETARD */}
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

              {/* ABSENT */}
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
      <button
        onClick={enregistrerAppel}
        className="mt-8 w-full py-3 bg-black text-white rounded-xl hover:bg-gray-900 transition shadow"
      >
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
                setRetardSelection(prev => ({
                  ...prev,
                  selected: Number(e.target.value)
                }))
              }
            >
              {[...Array(13)].map((_, i) => {
                const min = i * 5;
                return min === 0 ? null : (
                  <option key={min} value={min}>
                    {min} min
                  </option>
                );
              })}
            </select>

            <div className="flex justify-between mt-4">
              <button
                onClick={() => setRetardSelection(null)}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Annuler
              </button>

              <button
                onClick={applyRetard}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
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