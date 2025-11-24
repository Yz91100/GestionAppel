import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import BackButton from "../components/BackButton";

function AppelProfil() {
  const { id } = useParams();
  const navigate = useNavigate();
  useNavigationHistory();

  const [etudiants, setEtudiants] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [showMinutesSelect, setShowMinutesSelect] = useState(false);
  const [idAppel, setIdAppel] = useState(null);
  const [appelStatut, setAppelStatut] = useState(null);

  const normalizePresence = (p) => {
    if (!p) return "none";
    if (p === "present") return "P";
    if (p === "retard") return "R";
    if (p === "absent") return "A";
    return p;
  };

  useEffect(() => {
    async function load() {
      setLoading(true);
      const token = localStorage.getItem("token");

      try {
        // Récupérer l'id_appel
        const idAppelRes = await fetch(`http://localhost:3000/api/appel/byCours/${id}`, {
          headers: { Authorization: "Bearer " + token }
        });
        const idAppelData = await idAppelRes.json();
        setIdAppel(idAppelData.id_appel);

        // Récupérer les détails de l'appel avec les étudiants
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

          if (appelData.success && appelData.data) {
            setEtudiants(
              (appelData.data.etudiants || []).map(e => ({
                ...e,
                presence: normalizePresence(e.presence),
                minutes_retard: e.minutes_retard || null
              }))
            );
            setAppelStatut(appelData.data.statut || null);
          }
        }
      } catch (error) {
        console.error("Erreur chargement:", error);
        setMessage("❌ Erreur lors du chargement des étudiants");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const current = etudiants[index];

  function setPresence(status) {
    setEtudiants((prev) =>
      prev.map((e, i) =>
        i === index
          ? { ...e, presence: status, minutes_retard: status === "R" ? (e.minutes_retard || 5) : null }
          : e
      )
    );
    
    if (status === "R") {
      setShowMinutesSelect(true);
    } else {
      setShowMinutesSelect(false);
      // Passer automatiquement au suivant
      if (index < etudiants.length - 1) {
        setTimeout(() => setIndex(index + 1), 200);
      }
    }
  }

  function setMinutesRetard(minutes) {
    setEtudiants((prev) =>
      prev.map((e, i) => (i === index ? { ...e, minutes_retard: minutes } : e))
    );
    setShowMinutesSelect(false);
    // Passer à l'étudiant suivant
    if (index < etudiants.length - 1) {
      setTimeout(() => setIndex(index + 1), 200);
    }
  }

  function suivant() {
    if (index < etudiants.length - 1) setIndex(index + 1);
  }

  function precedent() {
    if (index > 0) setIndex(index - 1);
  }

  async function handleSave() {
    try {
      if (appelStatut === 'valide') {
        setMessage("❌ Impossible d'enregistrer : appel déjà validé");
        setTimeout(() => setMessage(""), 3000);
        return;
      }

      setSaving(true);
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
        setMessage("❌ " + (data.error || "Erreur lors de l'enregistrement"));
        setTimeout(() => setMessage(""), 3000);
        return;
      }

      setMessage("✅ Appel enregistré avec succès !");
      setMessage("✅ Appel enregistré avec succès !");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Erreur:", error);
      setMessage("❌ Erreur serveur");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  }

  async function voirRecapitulatif() {
    const allMarked = etudiants.every(e => e.presence !== "none");
    if (!allMarked) {
      setMessage("⚠️ Tous les étudiants doivent être marqués avant de voir le récapitulatif");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    navigate(`/enseignant/appel/${idAppel}/recap`, {
      state: { etudiants }
    });
  }

  if (loading || etudiants.length === 0) return <div className="p-6">Chargement…</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <BackButton />
      <h1 className="text-2xl font-bold mb-4 text-gray-800">Appel - Mode Profil</h1>

      {message && (
        <div className={`mb-4 p-3 rounded ${message.includes('✅') || message.includes('✔') ? 'bg-green-100 text-green-700' : message.includes('⚠️') ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-8">
        {/* Compteur et navigation */}
        <div className="text-center mb-6">
          <p className="text-sm text-gray-500 mb-2">Étudiant {index + 1} / {etudiants.length}</p>
          <div className="flex justify-center gap-4 mb-4">
            <button
              onClick={precedent}
              disabled={index === 0}
              className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              ← Précédent
            </button>
            <button
              onClick={suivant}
              disabled={index === etudiants.length - 1}
              className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Suivant →
            </button>
          </div>
        </div>

        {/* Photo et nom de l'étudiant */}
        <div className="text-center mb-8">
          {current.photo ? (
            <img
              src={current.photo}
              alt={`${current.nom} ${current.prenom}`}
              className="w-40 h-40 rounded-full object-cover mx-auto mb-4 border-4 border-gray-200 shadow-lg"
            />
          ) : (
            <div className="w-40 h-40 rounded-full bg-gray-300 flex items-center justify-center mx-auto mb-4 border-4 border-gray-200 shadow-lg">
              <span className="text-gray-600 font-bold text-5xl">
                {current.nom?.[0]}{current.prenom?.[0]}
              </span>
            </div>
          )}
          <h2 className="text-3xl font-bold text-gray-800">
            {current.prenom} {current.nom}
          </h2>
        </div>

        {/* Boutons de présence */}
        {!showMinutesSelect ? (
          <div className="flex flex-col gap-4">
            <button
              onClick={() => setPresence("P")}
              className={`py-4 rounded-lg font-semibold text-xl transition shadow-md ${
                current.presence === "P" ? "bg-green-600 text-white" : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              ✅ Présent
            </button>
            <button
              onClick={() => setPresence("R")}
              className={`py-4 rounded-lg font-semibold text-xl transition shadow-md ${
                current.presence === "R" ? "bg-blue-600 text-white" : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              ⏰ Retard
            </button>
            <button
              onClick={() => setPresence("A")}
              className={`py-4 rounded-lg font-semibold text-xl transition shadow-md ${
                current.presence === "A" ? "bg-red-600 text-white" : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              ❌ Absent
            </button>
          </div>
        ) : (
          <div>
            <p className="text-center mb-4 font-semibold text-gray-700">Sélectionnez le retard (en minutes) :</p>
            <div className="grid grid-cols-4 gap-3">
              {[5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60].map((min) => (
                <button
                  key={min}
                  onClick={() => setMinutesRetard(min)}
                  className="py-3 bg-blue-100 rounded-lg hover:bg-blue-200 font-semibold text-blue-800 transition"
                >
                  {min} min
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowMinutesSelect(false)}
              className="w-full mt-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
            >
              Annuler
            </button>
          </div>
        )}

        {/* Barre de progression */}
        <div className="mt-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progression</span>
            <span>{etudiants.filter(e => e.presence !== "none").length} / {etudiants.length}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all"
              style={{ width: `${(etudiants.filter(e => e.presence !== "none").length / etudiants.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Boutons d'action */}
        <div className="flex gap-4 mt-8">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition shadow-md"
          >
            {saving ? "Enregistrement..." : "💾 Enregistrer l'appel"}
          </button>
          <button
            onClick={voirRecapitulatif}
            className="flex-1 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition shadow-md"
          >
            📋 Voir récapitulatif
          </button>
        </div>
      </div>
    </div>
  );
}

export default AppelProfil;