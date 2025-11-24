import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import BackButton from "../components/BackButton";
import { API_URL, API_BASE_URL, buildAuthHeaders } from "../services/api";

const normalizePresence = (value) => {
  if (!value) return "none";
  if (["present", "retard", "absent", "none"].includes(value)) return value;
  if (value === "P") return "present";
  if (value === "R") return "retard";
  if (value === "A") return "absent";
  return value;
};

const resolvePhotoUrl = (photoPath) => {
  if (!photoPath) return null;
  if (photoPath.startsWith("http")) return photoPath;
  if (photoPath.startsWith("/")) return `${API_BASE_URL}${photoPath}`;
  return `${API_BASE_URL}/uploads/etudiants/${photoPath}`;
};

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
      try {
        const headers = buildAuthHeaders();
        const res = await fetch(`${API_URL}/appel/byCours/${id}`, { headers });
        const json = await res.json();

        setIdAppel(json?.id_appel ?? null);
        setAppelStatut(json?.data?.statut ?? null);

        const list = Array.isArray(json?.data?.etudiants) ? json.data.etudiants : [];
        const normalized = list.map((e) => ({
          id_etudiant: e.id_etudiant,
          nom: e.nom,
          prenom: e.prenom,
          presence: normalizePresence(e.presence),
          photo: e.photo || e.photo_path || null,
        }));

        setEtudiants(normalized);
      } catch (err) {
        console.error('Erreur chargement étudiants:', err);
        setEtudiants([]);
      } finally {
        setLoading(false);
      }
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
    if (!idAppel) {
      setMessage("❌ Impossible d'enregistrer : appel inconnu.");
      setTimeout(() => setMessage(""), 3000);
      return;
    }
    if (appelStatut === "valide") {
      setMessage("❌ Appel déjà validé.");
      setTimeout(() => setMessage(""), 3000);
      return;
    }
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

        <div className="relative">
          <div className="w-56 h-72 bg-gray-200 rounded-xl shadow-inner flex items-center justify-center overflow-hidden">
            {current && current.photo ? (
              <>
                <img
                  src={resolvePhotoUrl(current.photo)}
                  alt={`${current.prenom} ${current.nom}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const fallback = e.target.nextElementSibling;
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
                <div className="w-full h-full flex items-center justify-center bg-gray-100" style={{ display: 'none' }}>
                  <span className="text-3xl font-semibold text-gray-600">
                    {current.prenom?.[0] || ""}{current.nom?.[0] || ""}
                  </span>
                </div>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-100">
                <span className="text-3xl font-semibold text-gray-600">
                  {current?.prenom?.[0] || ""}{current?.nom?.[0] || ""}
                </span>
              </div>
            )}
          </div>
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
