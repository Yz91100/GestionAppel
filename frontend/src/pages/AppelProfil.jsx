import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import BackButton from "../components/BackButton";

function AppelProfil() {
  const { id } = useParams(); // id_cours
  const navigate = useNavigate();
  useNavigationHistory();

  const [etudiants, setEtudiants] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [idAppel, setIdAppel] = useState(null);
  const [appelStatut, setAppelStatut] = useState(null);
  const [saving, setSaving] = useState(false);
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);

      // 📹 Étudiants d'exemple (TA VERSION)
      setEtudiants([
        { id_etudiant: 1, nom: "Snow", prenom: "Jon", presence: "none" },
        { id_etudiant: 2, nom: "Stark", prenom: "Arya", presence: "none" },
        { id_etudiant: 3, nom: "Stark", prenom: "Sansa", presence: "none" },
        { id_etudiant: 4, nom: "Lannister", prenom: "Tyrion", presence: "none" },
      ]);

      setLoading(false);
    }

    load();
  }, [id]);

  const current = etudiants[index];

  function setPresence(status) {
    setEtudiants((prev) =>
      prev.map((e, i) => (i === index ? { ...e, presence: status } : e))
    );
  }

  const buildPresencesPayload = () =>
    etudiants.map((e) => ({
      id_etudiant: e.id_etudiant,
      presence: normalizePresence(e.presence) === "none" ? "absent" : normalizePresence(e.presence),
    }));

  async function handleSave() {
    try {
      setSaving(true);
      const res = await fetch(`${API_URL}/appel/${idAppel}/enregistrer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...buildAuthHeaders(),
        },
        body: JSON.stringify({
          presences: buildPresencesPayload(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de l'enregistrement");
      }

      setMessage("✅ Appel enregistré avec succès !");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(`❌ ${err.message || "Erreur serveur."}`);
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  }

  async function handleValidate() {
    if (!idAppel) {
      setMessage("❌ Impossible de valider : appel inconnu.");
      setTimeout(() => setMessage(""), 3000);
      return;
    }
    if (appelStatut === "valide") {
      setMessage("ℹ️ Appel déjà validé.");
      setTimeout(() => setMessage(""), 3000);
      return;
    }
    try {
      setValidating(true);
      const res = await fetch(`${API_URL}/appel/${idAppel}/valider`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...buildAuthHeaders(),
        },
        body: JSON.stringify({
          presences: buildPresencesPayload(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Impossible de valider l'appel");
      }

      setAppelStatut("valide");
      setMessage("🎉 Appel validé et envoyé à la scolarité.");
      setTimeout(() => setMessage(""), 3500);
      navigate(`/enseignant/appel/${idAppel}/recap`, {
        state: { etudiants: buildPresencesPayload().map((p, idx) => ({
          ...etudiants[idx],
          presence: p.presence,
        })) },
      });
    } catch (err) {
      setMessage(`❌ ${err.message || "Erreur serveur."}`);
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setValidating(false);
    }
  }

  if (loading || etudiants.length === 0)
    return <p className="p-10">Chargement…</p>;

  return (
    <div className="max-w-xl mx-auto mt-12 px-4">
      <div className="mb-4">
        <BackButton />
      </div>

      {message && (
        <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-lg shadow">
          {message}
        </div>
      )}

      <h1 className="text-3xl font-bold mb-6 text-center">
        Appel – Étudiant {index + 1}/{etudiants.length}
      </h1>

      <div className="relative flex items-center justify-center mb-6">
        <button
          onClick={() => setIndex(index - 1)}
          disabled={index === 0}
          className="absolute left-0 p-3 rounded-full shadow bg-white hover:bg-gray-100 transition"
        >
          ←
        </button>

        <div className="w-56 h-72 bg-gray-200 rounded-xl shadow-inner flex items-center justify-center overflow-hidden">
          <span className="text-gray-500">Photo indisponible</span>
        </div>

        <button
          onClick={() => setIndex(index + 1)}
          disabled={index === etudiants.length - 1}
          className="absolute right-0 p-3 rounded-full shadow bg-white hover:bg-gray-100 transition"
        >
          →
        </button>
      </div>

      <p className="text-2xl font-semibold text-center mb-6">
        {current.prenom} {current.nom}
      </p>

      <div className="flex justify-center gap-4 mb-10">
        <button
          onClick={() => setPresence("present")}
          className={`px-6 py-3 rounded-lg font-bold transition ${
            current.presence === "present"
              ? "bg-green-600 text-white"
              : "bg-green-100 text-green-800"
          }`}
        >
          P - Présent
        </button>

        <button
          onClick={() => setPresence("retard")}
          className={`px-6 py-3 rounded-lg font-bold transition ${
            current.presence === "retard"
              ? "bg-blue-600 text-white"
              : "bg-blue-100 text-blue-800"
          }`}
        >
          R - Retard
        </button>

        <button
          onClick={() => setPresence("absent")}
          className={`px-6 py-3 rounded-lg font-bold transition ${
            current.presence === "absent"
              ? "bg-red-600 text-white"
              : "bg-red-100 text-red-800"
          }`}
        >
          A - Absent
        </button>
      </div>

      <button
        onClick={handleSave}
        disabled={!idAppel || appelStatut === "valide" || saving || validating}
        className="w-full py-3 bg-black text-white rounded-xl hover:bg-gray-900 transition disabled:opacity-50"
      >
        {saving ? "Enregistrement..." : "Enregistrer l'appel"}
      </button>

      <button
        onClick={handleValidate}
        disabled={!idAppel || validating}
        className="mt-4 w-full py-3 bg-blue-600 text-white text-lg rounded-xl shadow hover:bg-blue-700 transition disabled:opacity-50"
      >
        {validating ? "Validation..." : "Valider l'appel"}
      </button>
    </div>
  );
}

export default AppelProfil;
