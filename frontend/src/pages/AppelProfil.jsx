import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useNavigationHistory } from "../hooks/useNavigationHistory";
import BackButton from "../components/BackButton";

const API_URL = "http://localhost:3000/api";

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
  const [showMinutesSelect, setShowMinutesSelect] = useState(false);

  const normalizePresence = (p) => {
    if (!p) return "none";
    if (p === "present") return "P";
    if (p === "retard") return "R";
    if (p === "absent") return "A";
    return p;
  };

  const buildAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const token = localStorage.getItem("token");

      try {
        // Récupérer ou créer l'appel pour ce cours
        const idAppelRes = await fetch(`${API_URL}/appel/byCours/${id}`, {
          headers: { Authorization: "Bearer " + token },
        });

        const idAppelData = await idAppelRes.json();
        setIdAppel(idAppelData.id_appel);

        if (idAppelData.data) {
          setEtudiants(
            (idAppelData.data.etudiants || []).map((e) => ({
              ...e,
              presence: normalizePresence(e.presence),
              minutes_retard: e.minutes_retard || null,
            }))
          );
          setAppelStatut(idAppelData.data.statut || null);
        } else {
          // Récupérer les détails de l'appel
          const appelRes = await fetch(
            `${API_URL}/appel/${idAppelData.id_appel}`,
            {
              headers: { Authorization: "Bearer " + token },
            }
          );
          const appelData = await appelRes.json();
          setEtudiants(
            (appelData?.data?.etudiants || []).map((e) => ({
              ...e,
              presence: normalizePresence(e.presence),
              minutes_retard: e.minutes_retard || null,
            }))
          );
          setAppelStatut(appelData?.data?.statut || null);
        }
      } catch (err) {
        console.error("Erreur chargement:", err);
        setMessage("❌ Erreur lors du chargement des étudiants");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id]);



  

  const current = etudiants[index];

  function setPresence(status) {
    if (appelStatut === "valide") return;

    setEtudiants((prev) =>
      prev.map((e, i) =>
        i === index
          ? { ...e, presence: status, minutes_retard: status === "R" ? (e.minutes_retard || null) : null }
          : e
      )
    );

    // Si on clique sur Retard, afficher le sélecteur de minutes
    if (status === "R") {
      setShowMinutesSelect(true);
    } else {
      setShowMinutesSelect(false);
      // Passer automatiquement au suivant après un délai
      if (index < etudiants.length - 1) {
        setTimeout(() => setIndex(index + 1), 300);
      }
    }
  }

  function setMinutesRetard(minutes) {
    setEtudiants((prev) =>
      prev.map((e, i) => (i === index ? { ...e, minutes_retard: minutes } : e))
    );
    setShowMinutesSelect(false);
    // Passer au suivant après sélection des minutes
    if (index < etudiants.length - 1) {
      setTimeout(() => setIndex(index + 1), 300);
    }
  }

  function goToPrevious() {
    if (index > 0) {
      setShowMinutesSelect(false);
      setIndex(index - 1);
    }
  }

  function goToNext() {
    if (index < etudiants.length - 1) {
      setShowMinutesSelect(false);
      setIndex(index + 1);
    }
  }

  const buildPresencesPayload = () =>
    etudiants.map((e) => ({
      id_etudiant: e.id_etudiant,
      presence: e.presence === "none" ? "P" : e.presence,  // "none" devient "P" (présent) par défaut
      minutes_retard: e.presence === "R" ? e.minutes_retard : null,
    }));

  async function handleSave() {
    if (!idAppel || appelStatut === "valide") {
      setMessage("❌ Impossible d'enregistrer");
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

    // Normaliser les présences pour le récapitulatif
    // Les étudiants non marqués ("none") sont considérés comme PRÉSENTS par défaut
    const etudiantsNormalises = etudiants.map((e) => ({
      ...e,
      presence:
        e.presence === "P"
          ? "present"
          : e.presence === "R"
          ? "retard"
          : e.presence === "A"
          ? "absent"
          : e.presence === "none"
          ? "present"  // "none" devient "present" par défaut
          : e.presence,
      minutes_retard: e.presence === "R" ? e.minutes_retard : null,
    }));

    navigate(`/enseignant/appel/${idAppel}/recap`, {
      state: { etudiants: etudiantsNormalises },
    });
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="ml-4">Chargement des étudiants...</p>
      </div>
    );
  }

  if (etudiants.length === 0) {
    return (
      <div className="max-w-xl mx-auto mt-12 px-4">
        <BackButton />
        <p className="text-center text-gray-500 mt-10">
          Aucun étudiant trouvé pour ce cours.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto mt-8 px-4">
      <div className="mb-4">
        <BackButton />
      </div>

      {message && (
        <div
          className={`mb-4 p-3 rounded-lg shadow ${
            message.includes("❌")
              ? "bg-red-100 text-red-800"
              : "bg-green-100 text-green-800"
          }`}
        >
          {message}
        </div>
      )}

      {appelStatut && (
        <div className="mb-3 text-sm text-gray-700 text-center">
          Statut de l'appel: <strong>{appelStatut}</strong>
        </div>
      )}

      <h1 className="text-2xl font-bold mb-4 text-center">
        Appel – Étudiant {index + 1}/{etudiants.length}
      </h1>

      {/* Barre de progression */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <div
          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((index + 1) / etudiants.length) * 100}%` }}
        ></div>
      </div>

      {/* Carte étudiant */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="relative flex items-center justify-center mb-4">
          {/* Bouton précédent */}
          <button
            onClick={goToPrevious}
            disabled={index === 0}
            className="absolute left-0 p-3 rounded-full shadow bg-gray-100 hover:bg-gray-200 transition disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ← Préc.
          </button>

          {/* Photo ou initiales */}
          <div className="w-48 h-60 bg-gray-200 rounded-xl shadow-inner flex items-center justify-center overflow-hidden">
            {current?.photo ? (
              <img
                src={current.photo}
                alt={`${current.prenom} ${current.nom}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-6xl font-bold text-gray-400">
                {current?.prenom?.[0]}
                {current?.nom?.[0]}
              </span>
            )}
          </div>

          {/* Bouton suivant */}
          <button
            onClick={goToNext}
            disabled={index === etudiants.length - 1}
            className="absolute right-0 p-3 rounded-full shadow bg-gray-100 hover:bg-gray-200 transition disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Suiv. →
          </button>
        </div>

        <p className="text-2xl font-semibold text-center mb-2">
          {current?.prenom} {current?.nom}
        </p>

        {/* Afficher les minutes si retard sélectionné */}
        {current?.presence === "R" && current?.minutes_retard && (
          <p className="text-center text-blue-600 font-semibold mb-4">
            Retard de {current.minutes_retard} minutes
          </p>
        )}

        {/* Statut actuel */}
        <div className="flex justify-center mb-4">
          <span
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              current?.presence === "P"
                ? "bg-green-100 text-green-800"
                : current?.presence === "R"
                ? "bg-blue-100 text-blue-800"
                : current?.presence === "A"
                ? "bg-red-100 text-red-800"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {current?.presence === "P"
              ? "✓ Présent"
              : current?.presence === "R"
              ? `⏰ Retard${
                  current?.minutes_retard ? ` (${current.minutes_retard} min)` : ""
                }`
              : current?.presence === "A"
              ? "✗ Absent"
              : "Non marqué"}
          </span>
        </div>
      </div>

      {/* Boutons de présence ou sélecteur de minutes */}
      {!showMinutesSelect ? (
        <div className="flex flex-col gap-4 mb-6">
          <button
            onClick={() => setPresence("P")}
            disabled={appelStatut === "valide"}
            className={`py-4 rounded-xl font-bold text-lg transition disabled:opacity-50 ${
              current?.presence === "P"
                ? "bg-green-600 text-white shadow-lg"
                : "bg-green-100 text-green-800 hover:bg-green-200"
            }`}
          >
            ✅ Présent
          </button>

          <button
            onClick={() => setPresence("R")}
            disabled={appelStatut === "valide"}
            className={`py-4 rounded-xl font-bold text-lg transition disabled:opacity-50 ${
              current?.presence === "R"
                ? "bg-blue-600 text-white shadow-lg"
                : "bg-blue-100 text-blue-800 hover:bg-blue-200"
            }`}
          >
            ⏰ Retard
          </button>

          <button
            onClick={() => setPresence("A")}
            disabled={appelStatut === "valide"}
            className={`py-4 rounded-xl font-bold text-lg transition disabled:opacity-50 ${
              current?.presence === "A"
                ? "bg-red-600 text-white shadow-lg"
                : "bg-red-100 text-red-800 hover:bg-red-200"
            }`}
          >
            ❌ Absent
          </button>
        </div>
      ) : (
        <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 mb-6">
          <p className="text-center text-blue-800 font-medium mb-4">
            Sélectionnez les minutes de retard :
          </p>
          <div className="grid grid-cols-4 gap-3">
            {[
              5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60
            ].map((min) => (
              <button
                key={min}
                onClick={() => setMinutesRetard(min)}
                className={`py-3 rounded-lg font-semibold transition ${
                  current?.minutes_retard === min
                    ? "bg-blue-600 text-white"
                    : "bg-white text-blue-800 border border-blue-300 hover:bg-blue-100"
                }`}
              >
                {min} min
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setShowMinutesSelect(false);
              // Passer au suivant si retard sans minutes
              if (index < etudiants.length - 1) {
                setTimeout(() => setIndex(index + 1), 300);
              }
            }}
            className="w-full mt-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            Passer sans préciser
          </button>
        </div>
      )}

      {/* Boutons d'action */}
      <button
        onClick={handleSave}
        disabled={!idAppel || appelStatut === "valide" || saving}
        className="w-full py-3 bg-black text-white rounded-xl hover:bg-gray-900 transition disabled:opacity-50 mb-3"
      >
        {saving ? "Enregistrement..." : "💾 Enregistrer l'appel"}
      </button>

      <button
        onClick={handleValidate}
        disabled={!idAppel}
        className="w-full py-3 bg-blue-600 text-white text-lg rounded-xl shadow hover:bg-blue-700 transition disabled:opacity-50"
      >
        ✓ Valider l'appel
      </button>

      {/* Récapitulatif rapide */}
      <div className="mt-6 p-4 bg-gray-50 rounded-xl">
        <h3 className="font-semibold mb-2 text-center">Récapitulatif</h3>
        <div className="flex justify-around text-sm">
          <span className="text-green-600">
            ✓{" "}
            {etudiants.filter((e) => e.presence === "P").length} présents
          </span>
          <span className="text-blue-600">
            ⏰ {etudiants.filter((e) => e.presence === "R").length} retards
          </span>
          <span className="text-red-600">
            ✗ {etudiants.filter((e) => e.presence === "A").length} absents
          </span>
          <span className="text-gray-500">
            ?{" "}
            {etudiants.filter((e) => e.presence === "none").length} non marqués
          </span>
        </div>
      </div>
    </div>
  );
}

export default AppelProfil;
