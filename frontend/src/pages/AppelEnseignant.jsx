import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getAllEtudiants } from "../services/etudiantsService";

function AppelEnseignant() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [etudiants, setEtudiants] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Charger étudiants depuis l'API
  useEffect(() => {
    const loadEtudiants = async () => {
      // Fallback données fictives par défaut
      const defaultData = [
        { id_etudiant: 1, nom: "Snow", prenom: "Jon", presence: "none" },
        { id_etudiant: 2, nom: "Stark", prenom: "Arya", presence: "none" },
        { id_etudiant: 3, nom: "Stark", prenom: "Sansa", presence: "none" },
        { id_etudiant: 4, nom: "Stark", prenom: "Bran", presence: "none" },
        { id_etudiant: 5, nom: "Lannister", prenom: "Tyrion", presence: "none" },
        { id_etudiant: 6, nom: "Targaryen", prenom: "Daenerys", presence: "none" },
      ];

      try {
        const data = await getAllEtudiants();
        if (data && data.length > 0) {
          // Ajouter la clé 'presence' à chaque étudiant
          const etudiantsWithPresence = data.map((e) => ({
            ...e,
            id_etudiant: e.id,
            presence: "none",
          }));
          setEtudiants(etudiantsWithPresence);
        } else {
          setEtudiants(defaultData);
        }
        setError(null);
      } catch (err) {
        console.error("Erreur lors du chargement des étudiants:", err);
        // Utiliser les données fictives en cas d'erreur
        setEtudiants(defaultData);
      } finally {
        setLoading(false);
      }
    };
    loadEtudiants();
  }, [id]);

  const filtered = etudiants.filter((e) =>
    (e.nom + e.prenom).toLowerCase().includes(recherche.toLowerCase())
  );

  function toutPresent() {
    setEtudiants((prev) =>
      prev.map((e) => ({ ...e, presence: "present" }))
    );
  }

  function setPresence(idEtudiant, statut) {
    setEtudiants((prev) =>
      prev.map((e) =>
        e.id_etudiant === idEtudiant ? { ...e, presence: statut } : e
      )
    );
  }

  if (loading) return <p className="p-10">Chargement des étudiants...</p>;

  if (error) return <p className="p-10 text-red-600">{error}</p>;

  return (
    <div className="max-w-4xl mx-auto mt-10 px-4">

      {/* Bouton retour modernisé */}
      <button
        onClick={() => navigate("/enseignant")}
        className="mb-6 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg shadow hover:bg-gray-200 transition"
      >
        ← Retour à l'accueil
      </button>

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

      {/* Liste des étudiants modernisée */}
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

            {/* Boutons P / R / A modernisés */}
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

              {/* ABSENT (rouge normal) */}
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

      {/* Navigation cours */}
      <div className="flex justify-between mt-10 text-blue-700 font-semibold">
        <button
          onClick={() => navigate(`/enseignant/appel/${Number(id) - 1}`)}
          className="hover:underline"
        >
          ← Cours précédent
        </button>

        <button
          onClick={() => navigate(`/enseignant/appel/${Number(id) + 1}`)}
          className="hover:underline"
        >
          Cours suivant →
        </button>
      </div>

      {/* Bouton sauvegarde modernisé */}
      <button
        className="mt-10 w-full py-3 bg-black text-white text-lg rounded-xl shadow hover:bg-gray-900 transition"
      >
        Enregistrer l'appel
      </button>
    </div>
  );
}

export default AppelEnseignant;
