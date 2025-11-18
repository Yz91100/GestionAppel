import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";


function AppelEnseignant() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [etudiants, setEtudiants] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState("");

  const [idAppel, setIdAppel] = useState(null);
  //const { id_cours } = useParams();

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

    // 🔹 2) Récupérer les présences enregistrées
    const appelRes = await fetch(`http://localhost:3000/api/appel/${idAppelData.id_appel}`, {
      headers: { Authorization: "Bearer " + token }
    });

    const appelData = await appelRes.json();

    // 🔹 3) On récupère les étudiants avec leur présence existante
    setEtudiants(appelData.data.etudiants);

    setLoading(false);
  }

  loadData();
}, [id]);

  const filtered = etudiants.filter((e) =>
    (e.nom + e.prenom).toLowerCase().includes(recherche.toLowerCase())
  );

  function toutPresent() {
    setEtudiants((prev) =>
      prev.map((e) => ({ ...e, presence: "present" }))
    );
  }



  async function handleSave() {
  try {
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
    setEtudiants((prev) =>
      prev.map((e) =>
        e.id_etudiant === idEtudiant ? { ...e, presence: statut } : e
      )
    );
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

      {/* Barre de recherche modernisée */}
      <input
        type="text"
        placeholder="Rechercher un étudiant..."
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        className="w-full mb-6 p-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />

      {/* Bouton tout présent modernisé */}
      <button
        onClick={toutPresent}
        className="mb-6 px-5 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition"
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
                {e.prenom[0]}{e.nom[0]}
              </div>
              <span className="text-lg font-medium text-gray-800">
                {e.prenom} {e.nom}
              </span>
            </div>

            {/* Boutons P / R / A */}
            <div className="flex gap-2">

              {/* PRESENT */}
              <button
                onClick={() => setPresence(e.id_etudiant, "present")}
                className={`px-4 py-2 rounded-lg font-bold transition ${
                  e.presence === "present"
                    ? "bg-green-600 text-white shadow"
                    : "bg-green-100 text-green-800 hover:bg-green-200"
                }`}
              >
                P
              </button>

              {/* RETARD */}
              <button
                onClick={() => setPresence(e.id_etudiant, "retard")}
                className={`px-4 py-2 rounded-lg font-bold transition ${
                  e.presence === "retard"
                    ? "bg-blue-600 text-white shadow"
                    : "bg-blue-100 text-blue-800 hover:bg-blue-200"
                }`}
              >
                R
              </button>

              {/* ABSENT */}
              <button
                onClick={() => setPresence(e.id_etudiant, "absent")}
                className={`px-4 py-2 rounded-lg font-bold transition ${
                  e.presence === "absent"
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
  className="mt-10 w-full py-3 bg-black text-white text-lg rounded-xl shadow hover:bg-gray-900 transition"
>
  Enregistrer l'appel
</button>


      
      {/*Bouton validation */}
      <button 
      onClick={() => navigate(`/enseignant/appel/${idAppel}/recap`, { state: { etudiants } })}
      
      className="mt-4 w-full py-3 bg-blue-600 text-white text-lg rounded-xl shadow hover:bg-blue-700 transition"
      >
        Valider l'appel
      </button>



    </div>
  );
}

export default AppelEnseignant;
