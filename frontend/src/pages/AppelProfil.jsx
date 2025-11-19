import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEtudiantsByCours, createAppel } from "../services/etudiantsService";

function AppelProfil() {
  const { id } = useParams(); // id = idAppel
  const navigate = useNavigate();

  const [etudiants, setEtudiants] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(""); // <-- AJOUTÉ

  useEffect(() => {
    const load = async () => {
      const fallback = [
        { id_etudiant: 1, nom: "Snow", prenom: "Jon", presence: "none" },
        { id_etudiant: 2, nom: "Stark", prenom: "Arya", presence: "none" },
        { id_etudiant: 3, nom: "Stark", prenom: "Sansa", presence: "none" },
        { id_etudiant: 4, nom: "Lannister", prenom: "Tyrion", presence: "none" },
      ];

      try {
        const data = await getEtudiantsByCours(id);
        const formatted = data.map((e) => ({
          ...e,
          id_etudiant: e.id,
          presence: "none",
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

  // === ENREGISTRER === //
  async function handleSave() {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:3000/api/appel/${id}/enregistrer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            presences: etudiants.map((e) => ({
              id_etudiant: e.id_etudiant,
              presence: e.presence,
            })),
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMessage("❌ " + (data.error || "Erreur lors de l’enregistrement"));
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

  if (loading || etudiants.length === 0)
    return <p className="p-10">Chargement…</p>;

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
      {/* Retour */}
      <button
        onClick={() => navigate(`/enseignant/appel/${id}/mode`)}
        className="mb-4 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
      >
        ← Retour
      </button>

      {/* MESSAGE */}
      {message && (
        <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-lg shadow">
          {message}
        </div>
      )}

      {/* TITRE */}
      <h1 className="text-3xl font-bold mb-6 text-center">
        Appel — Étudiant {index + 1}/{etudiants.length}
      </h1>

      {/* PHOTO + FLECHES */}
      <div className="relative flex items-center justify-center mb-6">
        <button
          onClick={() => setIndex(index - 1)}
          disabled={index === 0}
          className={`absolute left-0 p-3 rounded-full shadow bg-white hover:bg-gray-100 transition ${
            index === 0 ? "opacity-30 cursor-not-allowed" : ""
          }`}
        >
          ←
        </button>

        <div className="w-56 h-72 bg-gray-200 rounded-xl shadow-inner flex items-center justify-center overflow-hidden">
          {current.photo ? (
            <img src={current.photo} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-gray-500">Photo indisponible</span>
          )}
        </div>

        <button
          onClick={() => setIndex(index + 1)}
          disabled={index === etudiants.length - 1}
          className={`absolute right-0 p-3 rounded-full shadow bg-white hover:bg-gray-100 transition ${
            index === etudiants.length - 1 ? "opacity-30 cursor-not-allowed" : ""
          }`}
        >
          →
        </button>
      </div>

      {/* NOM */}
      <p className="text-2xl font-semibold text-center mb-6">
        {current.prenom} {current.nom}
      </p>

      {/* BOUTONS P/R/A */}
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

      {/* ENREGISTRER */}
      <button
        onClick={handleSave}
        className="w-full py-3 bg-black text-white rounded-xl hover:bg-gray-900 transition"
      >
        Enregistrer l'appel
      </button>

      {/* VALIDER */}
      <button
        onClick={() =>
          navigate(`/enseignant/appel/${id}/recap`, { state: { etudiants } })
        }
        className="mt-4 w-full py-3 bg-blue-600 text-white text-lg rounded-xl shadow hover:bg-blue-700 transition"
      >
        Valider l'appel
      </button>
    </div>
  );
}

export default AppelProfil;