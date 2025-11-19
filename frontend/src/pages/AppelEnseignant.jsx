import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEtudiantsByCours, createAppel } from "../services/etudiantsService";


function AppelEnseignant() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [etudiants, setEtudiants] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [message, setMessage] = useState("");

  const [idAppel, setIdAppel] = useState(null);
  const [appelStatut, setAppelStatut] = useState(null);
  //const { id_cours } = useParams();

const normalizePresence = (p) => {
  if (!p) return "A";        // null → A (absent par défaut)
  if (p === "present") return "P";
  if (p === "retard") return "R";
  if (p === "absent") return "A";
  return p; // déjà en P / R / A
};

  // Charger étudiants fictifs (ANCIEN COMPORTEMENT)
  useEffect(() => {
  async function loadData() {
    setLoading(true);

    const token = localStorage.getItem("token");

    // 🔹 1) Récupérer idAppel depuis idCours
    const idAppelRes = await fetch(`http://localhost:3000/api/appel/byCours/${id}`, {
      headers: { Authorization: "Bearer " + token }
    });

    const idAppelData = await idAppelRes.json();
    setIdAppel(idAppelData.id_appel);

    // If /byCours returned details, use them (avoids a second request)
    if (idAppelData.data) {
     setEtudiants(
      (idAppelData.data.etudiants || []).map(e => ({
      ...e,
      presence: normalizePresence(e.presence)
      }))
    );
      setAppelStatut(idAppelData.data.statut || null);
    } else {
      // 🔹 2) Récupérer les présences enregistrées
      const appelRes = await fetch(`http://localhost:3000/api/appel/${idAppelData.id_appel}`, {
        headers: { Authorization: "Bearer " + token }
      });

      const appelData = await appelRes.json();

      // 🔹 3) On récupère les étudiants avec leur présence existante
      setEtudiants(appelData?.data?.etudiants || []);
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
      prev.map((e) => ({ ...e, presence: "P" }))
    );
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
        })),
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage("❌ " + (data.error || "Erreur lors de l’enregistrement"));
      setTimeout(() => setMessage(""), 3000); // <-- disparaît automatiquement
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
    if (appelStatut === 'valide') return; // interdit de modifier si validé
    setEtudiants((prev) =>
      prev.map((e) =>
        e.id_etudiant === idEtudiant ? { ...e, presence: statut } : e
      )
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
        setError("Tous les étudiants doivent être marqués (P, R ou A)");
        setSaving(false);
        return;
      }
      
      // Préparer les données - mapper "present" et "retard" à "P" et "R", sinon "A"
      const presences = etudiants.map(e => ({
        id_etudiant: e.id_etudiant,
        presence: e.presence === "none" ? "A" : e.presence
      }));
      
      // Créer l'appel
      const result = await createAppel(id, presences);
      
      // Afficher le message avec le nombre d'absents et de présents
      const nbPresents = result.presents || 0;
      const nbAbsents = result.absents || 0;
      const nbRetards = result.retards || 0;
      setSuccess(`✅ Appel enregistré! | ${nbPresents} présent(s) | ${nbRetards} retard(s) | ${nbAbsents} absent(s)`);
      console.log('📝 Appel sauvegardé:', result);
      
      // PAS DE REDIRECTION - Le message reste visible sur la page
    } catch (err) {
      setError(err.message || "Erreur lors de l'enregistrement");
      console.error('❌ Erreur:', err);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="p-10">Chargement des étudiants...</p>;

  return (
    <div className="max-w-4xl mx-auto mt-10 px-4">

      {/* Bouton retour modernisé */}
      <button
        onClick={() => navigate("/enseignant")}
        className="mb-6 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg shadow hover:bg-gray-200 transition"
      >
        ← Retour à l'accueil
      </button>


    
      {/* Message success */}
      {message && (
        <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-lg shadow">
          {message}
        </div>
      )}

      {/* Titre */}
      <h1 className="text-4xl font-bold mb-6 tracking-tight text-gray-800">
        Prise d'appel — Cours {id}
      </h1>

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

      {/* Barre de recherche modernisée */}
      <input
        type="text"
        placeholder="Rechercher un étudiant..."
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        className="w-full mb-6 p-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />

      {/* Statut de l'appel */}
      {appelStatut && (
        <div className="mb-3 text-sm text-gray-700">Statut de l'appel: <strong>{appelStatut}</strong></div>
      )}

      {/* Bouton tout présent modernisé */}
      <button
        onClick={toutPresent}
        disabled={saving || appelStatut === 'valide'}
        className="mb-6 px-5 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition disabled:opacity-50"
      >
        ✔ Tout le monde présent
      </button>

      {/* Liste des étudiants */}
      <div className="space-y-4">
        {filtered.map((e) => (
          <div
            key={e.id_etudiant}
            className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition"
          >
            {/* Profil */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-700">
                {(e.prenom?.[0] ?? "")}{(e.nom?.[0] ?? "")}
              </div>
              <span className="text-lg font-medium text-gray-800">
                {e.prenom || ""} {e.nom || ""}
              </span>
            </div>

            {/* Boutons P / R / A */}
            <div className="flex gap-2">

              {/* PRESENT */}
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

              {/* RETARD */}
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

              {/* ABSENT */}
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
        ))}
      </div>

      {/* Bouton sauvegarde */}
      <button
      onClick={handleSave}
      disabled={appelStatut === 'valide'}
      className="mt-10 w-full py-3 bg-black text-white text-lg rounded-xl shadow hover:bg-gray-900 transition disabled:opacity-50"
    >
      Enregistrer l'appel
    </button>


      
      {/*Bouton validation */}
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
        e.presence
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
