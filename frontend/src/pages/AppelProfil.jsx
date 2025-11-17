import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEtudiantsByCours, createAppel } from "../services/etudiantsService";

function AppelProfil() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [etudiants, setEtudiants] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getEtudiantsByCours(id);
        const formatted = data.map((e) => ({
          ...e,
          presence: "none"
        }));
        setEtudiants(formatted);
      } catch (err) {
        setError("Erreur lors du chargement des étudiants");
        console.error(err);
      }

      setLoading(false);
    };

    load();
  }, [id]);

  if (loading) return <p className="p-10">Chargement…</p>;

  const current = etudiants[index];

  function setPresence(status) {
    setEtudiants((prev) =>
      prev.map((e, i) => (i === index ? { ...e, presence: status } : e))
    );
  }

  async function enregistrerAppel() {
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      
      // Vérifier que tous les étudiants ont un statut
      const invalid = etudiants.some(e => e.presence === "none");
      if (invalid) {
        setError("Tous les étudiants doivent être marqués");
        setSaving(false);
        return;
      }
      
      // Mapper les valeurs frontend vers le format backend
      const mapPresenceToBackend = (val) => {
        if (val === "present") return "P";
        if (val === "absent") return "A";
        if (val === "retard") return "R";
        return val;
      };
      
      // Préparer les données
      const presences = etudiants.map(e => ({
        id_etudiant: e.id_etudiant,
        presence: mapPresenceToBackend(e.presence)
      }));
      
      // Créer l'appel
      const result = await createAppel(id, presences);
      
      // Afficher le message avec les décomptes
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

  return (
    <div className="max-w-xl mx-auto mt-12 px-4">

      {/* RETOUR à gauche */}
      <button
        onClick={() => navigate(`/enseignant/appel/${id}/mode`)}
        className="mb-4 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
      >
        ← Retour
      </button>

      {/* Messages d'erreur */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {/* Messages de succès */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
          {success}
        </div>
      )}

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
          disabled={saving}
          className={`px-6 py-3 rounded-lg font-bold transition ${
            current.presence === "present"
              ? "bg-green-600 text-white shadow"
              : "bg-green-100 text-green-800 hover:bg-green-200"
          } disabled:opacity-50`}
        >
          P - Présent
        </button>

        <button
          onClick={() => setPresence("retard")}
          disabled={saving}
          className={`px-6 py-3 rounded-lg font-bold transition ${
            current.presence === "retard"
              ? "bg-blue-600 text-white shadow"
              : "bg-blue-100 text-blue-800 hover:bg-blue-200"
          } disabled:opacity-50`}
        >
          R - Retard
        </button>

        <button
          onClick={() => setPresence("absent")}
          disabled={saving}
          className={`px-6 py-3 rounded-lg font-bold transition ${
            current.presence === "absent"
              ? "bg-red-600 text-white shadow"
              : "bg-red-100 text-red-800 hover:bg-red-200"
          } disabled:opacity-50`}
        >
          A - Absent
        </button>
      </div>

      {/* BOUTON SAUVEGARDE */}
      <button 
        onClick={enregistrerAppel}
        disabled={saving || loading}
        className="w-full py-3 bg-black text-white rounded-xl hover:bg-gray-900 transition disabled:opacity-50">
        {saving ? "⏳ Enregistrement..." : "📝 Enregistrer l'appel"}
      </button>

    </div>
  );
}

export default AppelProfil;
