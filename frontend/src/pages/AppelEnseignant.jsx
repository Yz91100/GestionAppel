import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import { getEtudiantsByCours, createAppel } from "../services/etudiantsService";
import BackButton from "../components/BackButton";


function AppelEnseignant() {
  const { id } = useParams();
  const navigate = useNavigate();
  useNavigationHistory();

  const [etudiants, setEtudiants] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [message, setMessage] = useState("");
  const [idAppel, setIdAppel] = useState(null);
  const [appelStatut, setAppelStatut] = useState(null);
  const [showMinutesSelect, setShowMinutesSelect] = useState(null);

  const normalizePresence = (p) => {
    if (!p) return "P";
    if (p === "present") return "P";
    if (p === "retard") return "R";
    if (p === "absent") return "A";
    return p;
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const token = localStorage.getItem("token");

      const idAppelRes = await fetch(`http://localhost:3000/api/appel/byCours/${id}`, {
        headers: { Authorization: "Bearer " + token }
      });

      const idAppelData = await idAppelRes.json();
      setIdAppel(idAppelData.id_appel);

      if (idAppelData.data) {
        setEtudiants(
          (idAppelData.data.etudiants || []).map(e => ({
            ...e,
            presence: normalizePresence(e.presence),
            minutes_retard: e.minutes_retard || null
          }))
        );
        setAppelStatut(idAppelData.data.statut || null);
      } else {
        const appelRes = await fetch(`http://localhost:3000/api/appel/${idAppelData.id_appel}`, {
          headers: { Authorization: "Bearer " + token }
        });
        const appelData = await appelRes.json();
        setEtudiants((appelData?.data?.etudiants || []).map(e => ({
          ...e,
          presence: normalizePresence(e.presence),
          minutes_retard: e.minutes_retard || null
        })));
        setAppelStatut(appelData?.data?.statut || null);
      }

      setLoading(false);
    }

    loadData();
  }, [id]);

  const normalizedSearch = recherche.toLowerCase();
  const filtered = (Array.isArray(etudiants) ? etudiants : []).filter((e) => {
    const nom = e && e.nom != null ? String(e.nom) : "";
    const prenom = e && e.prenom != null ? String(e.prenom) : "";
    return (nom + " " + prenom).toLowerCase().includes(normalizedSearch);
  });

  function toutPresent() {
    setEtudiants((prev) =>
      prev.map((e) => ({ ...e, presence: "P", minutes_retard: null }))
    );
    setShowMinutesSelect(null);
  }

  async function handleSave() {
    try {
      if (appelStatut === 'valide') {
        setMessage("❌ Impossible d'enregistrer : appel déjà validé");
        setTimeout(() => setMessage(""), 3000);
        return;
      }
      const token = localStorage.getItem("token");

      const res = await fetch(`http://localhost:3000/api/appel/${idAppel}/enregistrer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          presences: etudiants.map((e) => ({
            id_etudiant: e.id_etudiant,
            presence: e.presence,
            minutes_retard: e.presence === "R" ? (e.minutes_retard || null) : null
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage("❌ " + (data.error || "Erreur lors de l'enregistrement"));
        setTimeout(() => setMessage(""), 3000);
        return;
      }

      setMessage("✔ Appel enregistré avec succès !");
      setTimeout(() => setMessage(""), 3000);

    } catch (err) {
      setMessage("❌ Erreur serveur.");
      setTimeout(() => setMessage(""), 3000);
    }
  }

  function setPresence(idEtudiant, statut) {
    if (appelStatut === 'valide') return;
    setEtudiants((prev) =>
      prev.map((e) =>
        e.id_etudiant === idEtudiant
          ? { ...e, presence: statut, minutes_retard: statut === "R" ? (e.minutes_retard || null) : null }
          : e
      )
    );

    if (statut === "R") {
      setShowMinutesSelect(idEtudiant);
    } else {
      setShowMinutesSelect(null);
    }
  }

  function setMinutesRetard(idEtudiant, minutes) {
    setEtudiants((prev) =>
      prev.map((e) => (e.id_etudiant === idEtudiant ? { ...e, minutes_retard: minutes } : e))
    );
    setShowMinutesSelect(null);
  }

  if (loading) return <p className="p-10">Chargement des étudiants...</p>;

  return (
    <div className="max-w-4xl mx-auto mt-10 px-4">
      <div className="mb-6">
        <BackButton />
      </div>
      
      {message && (
        <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-lg shadow">
          {message}
        </div>
      )}

      <h1 className="text-4xl font-bold mb-6 tracking-tight text-gray-800">
        Prise d'appel — Cours {id}
      </h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
          {success}
        </div>
      )}

      <input
        type="text"
        placeholder="Rechercher un étudiant..."
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        className="w-full mb-6 p-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />

      {appelStatut && (
        <div className="mb-3 text-sm text-gray-700">Statut de l'appel: <strong>{appelStatut}</strong></div>
      )}

      <button
        onClick={toutPresent}
        disabled={saving || appelStatut === 'valide'}
        className="mb-6 px-5 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition disabled:opacity-50"
      >
        ✔ Tout le monde présent
      </button>

      <div className="space-y-4">
        {filtered.map((e) => (
          <div
            key={e.id_etudiant}
            className="flex flex-col bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-700">
                  {(e.prenom?.[0] ?? "")}{(e.nom?.[0] ?? "")}
                </div>
                <span className="text-lg font-medium text-gray-800">
                  {e.prenom || ""} {e.nom || ""}
                  {e.presence === "R" && e.minutes_retard && (
                    <span className="ml-2 text-blue-600 font-semibold">({e.minutes_retard} min)</span>
                  )}
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setPresence(e.id_etudiant, "P")}
                  disabled={saving || appelStatut === 'valide'}
                  className={`px-4 py-2 rounded-lg font-bold transition disabled:opacity-50 ${
                    e.presence === "P"
                      ? "bg-green-600 text-white shadow"
                      : "bg-green-100 text-green-800 hover:bg-green-200"
                  }`}
                >
                  P
                </button>

                <button
                  onClick={() => setPresence(e.id_etudiant, "R")}
                  disabled={saving || appelStatut === 'valide'}
                  className={`px-4 py-2 rounded-lg font-bold transition disabled:opacity-50 ${
                    e.presence === "R"
                      ? "bg-blue-600 text-white shadow"
                      : "bg-blue-100 text-blue-800 hover:bg-blue-200"
                  }`}
                >
                  R
                </button>

                <button
                  onClick={() => setPresence(e.id_etudiant, "A")}
                  disabled={saving || appelStatut === 'valide'}
                  className={`px-4 py-2 rounded-lg font-bold transition disabled:opacity-50 ${
                    e.presence === "A"
                      ? "bg-red-600 text-white shadow"
                      : "bg-red-100 text-red-800 hover:bg-red-200"
                  }`}
                >
                  A
                </button>
              </div>
            </div>

            {showMinutesSelect === e.id_etudiant && (
              <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800 mb-2 font-medium">Minutes de retard :</p>
                <div className="flex flex-wrap gap-2">
                  {[5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60].map((min) => (
                    <button
                      key={min}
                      onClick={() => setMinutesRetard(e.id_etudiant, min)}
                      className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                        e.minutes_retard === min
                          ? "bg-blue-600 text-white"
                          : "bg-white text-blue-800 border border-blue-300 hover:bg-blue-100"
                      }`}
                    >
                      {min} min
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={handleSave}
        disabled={appelStatut === 'valide'}
        className="mt-10 w-full py-3 bg-black text-white text-lg rounded-xl shadow hover:bg-gray-900 transition disabled:opacity-50"
      >
        Enregistrer l'appel
      </button>

      <button
        onClick={() => {
          if (!idAppel) {
            console.error("❌ idAppel non chargé !");
            return;
          }

          const etudiantsNormalises = etudiants.map(e => ({
            ...e,
            presence:
              e.presence === "P" ? "present" :
              e.presence === "R" ? "retard" :
              e.presence === "A" ? "absent" :
              e.presence,
            minutes_retard: e.presence === "R" ? e.minutes_retard : null
          }));

          navigate(`/enseignant/appel/${idAppel}/recap`, {
            state: { etudiants: etudiantsNormalises }
          });
        }}
        disabled={!idAppel}
        className="mt-4 w-full py-3 bg-blue-600 text-white text-lg rounded-xl shadow hover:bg-blue-700 transition disabled:opacity-50"
      >
        Valider l'appel
      </button>
    </div>
  );
}

export default AppelEnseignant;
