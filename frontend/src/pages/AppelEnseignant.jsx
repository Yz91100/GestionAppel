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
    setEtudiants((prev) => prev.map((e) => ({ ...e, presence: "P", minutes_retard: null })));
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
            minutes_retard: e.presence === "R" ? e.minutes_retard : null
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
          ? { ...e, presence: statut, minutes_retard: statut === "R" ? (e.minutes_retard || 5) : null }
          : e
      )
    );
  }

  function setMinutesRetard(idEtudiant, minutes) {
    setEtudiants((prev) =>
      prev.map((e) =>
        e.id_etudiant === idEtudiant ? { ...e, minutes_retard: minutes } : e
      )
    );
  }

  async function enregistrerAppel() {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const invalid = etudiants.some(e => e.presence === "none");
      if (invalid) {
        setError("Tous les étudiants doivent être marqués (P, R ou A)");
        setSaving(false);
        return;
      }

      const presences = etudiants.map(e => ({
        id_etudiant: e.id_etudiant,
        presence: e.presence === "none" ? "A" : e.presence,
        minutes_retard: e.presence === "R" ? e.minutes_retard : null
      }));

      const result = await createAppel(id, presences);

      const nbPresents = result.presents || 0;
      const nbAbsents = result.absents || 0;
      const nbRetards = result.retards || 0;

      setSuccess(`✅ Appel enregistré! | ${nbPresents} présent(s) | ${nbRetards} retard(s) | ${nbAbsents} absent(s)`);
      console.log('📝 Appel sauvegardé:', result);
    } catch (err) {
      setError(err.message || "Erreur lors de l'enregistrement");
      console.error('❌ Erreur:', err);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="p-6">Chargement des étudiants...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <BackButton />
      <h1 className="text-2xl font-bold mb-4 text-gray-800">Appel - Mode Liste</h1>

      {message && (
        <div className={`mb-4 p-3 rounded ${message.includes('✔') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      {error && <div className="mb-4 p-3 rounded bg-red-100 text-red-700">{error}</div>}
      {success && <div className="mb-4 p-3 rounded bg-green-100 text-green-700">{success}</div>}

      <div className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Rechercher un étudiant..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="flex-1 px-4 py-2 border rounded"
        />
        <button onClick={toutPresent} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
          Tous présents
        </button>
      </div>

      <div className="bg-white rounded shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Nom</th>
              <th className="p-3 text-left">Prénom</th>
              <th className="p-3 text-center">Statut</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.id_etudiant} className="border-t hover:bg-gray-50">
                <td className="p-3">{e.nom}</td>
                <td className="p-3">{e.prenom}</td>
                <td className="p-3">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => setPresence(e.id_etudiant, "P")}
                      className={`px-3 py-1 rounded font-semibold ${
                        e.presence === "P" ? "bg-green-600 text-white" : "bg-gray-200"
                      }`}
                      disabled={appelStatut === 'valide'}
                    >
                      P
                    </button>
                    <button
                      onClick={() => setPresence(e.id_etudiant, "R")}
                      className={`px-3 py-1 rounded font-semibold ${
                        e.presence === "R" ? "bg-blue-600 text-white" : "bg-gray-200"
                      }`}
                      disabled={appelStatut === 'valide'}
                    >
                      R
                    </button>
                    <button
                      onClick={() => setPresence(e.id_etudiant, "A")}
                      className={`px-3 py-1 rounded font-semibold ${
                        e.presence === "A" ? "bg-red-600 text-white" : "bg-gray-200"
                      }`}
                      disabled={appelStatut === 'valide'}
                    >
                      A
                    </button>
                    
                    {e.presence === "R" && (
                      <select
                        value={e.minutes_retard || 5}
                        onChange={(ev) => setMinutesRetard(e.id_etudiant, parseInt(ev.target.value))}
                        className="ml-2 px-2 py-1 border rounded text-sm"
                        disabled={appelStatut === 'valide'}
                      >
                        <option value={5}>5 min</option>
                        <option value={10}>10 min</option>
                        <option value={15}>15 min</option>
                        <option value={20}>20 min</option>
                        <option value={25}>25 min</option>
                        <option value={30}>30 min</option>
                        <option value={35}>35 min</option>
                        <option value={40}>40 min</option>
                        <option value={45}>45 min</option>
                        <option value={50}>50 min</option>
                        <option value={55}>55 min</option>
                        <option value={60}>60 min</option>
                      </select>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex gap-4">
        <button
          onClick={handleSave}
          disabled={appelStatut === 'valide' || saving}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {saving ? "Enregistrement..." : "Enregistrer"}
        </button>
        <button
          onClick={() => navigate(`/enseignant/appel/${idAppel}/recap`, { state: { etudiants } })}
          className="px-6 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
        >
          Voir le récapitulatif
        </button>
      </div>
    </div>
  );
}

export default AppelEnseignant;
