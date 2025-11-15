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

  // Filtrage
  const filtered = etudiants.filter((e) =>
    (e.nom + e.prenom).toLowerCase().includes(recherche.toLowerCase())
  );

  // Sélectionner tout le monde présent
  function toutPresent() {
    setEtudiants((prev) =>
      prev.map((e) => ({ ...e, presence: "present" }))
    );
  }

  // Mettre P/R/A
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
      {/* BOUTON RETOUR */}
      <button
        onClick={() => navigate("/enseignant")}
        className="mb-6 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
      >
        ← Retour à l'accueil
      </button>
      {/* TITRE */}
      <h1 className="text-4xl font-bold mb-6">
        Prise d'appel — Cours {id}
      </h1>

      {/* BARRE DE RECHERCHE */}
      <input
        type="text"
        placeholder="Rechercher un étudiant..."
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        className="w-full mb-6 p-3 border rounded-lg shadow-sm"
      />

      {/* BOUTON TOUT PRÉSENT */}
      <button
        onClick={toutPresent}
        className="mb-6 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
      >
        ✔ Tout le monde présent
      </button>

      {/* LISTE DES ÉTUDIANTS */}
      <div className="space-y-4">
        {filtered.map((e) => (
          <div
            key={e.id_etudiant}
            className="flex items-center justify-between bg-gray-100 p-4 rounded-xl shadow"
          >
            {/* Nom + initiales */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center font-bold">
                {e.prenom[0]}
                {e.nom[0]}
              </div>
              <span className="text-lg">
                {e.prenom} {e.nom}
              </span>
            </div>

            {/* BOUTONS P / R / A */}
            <div className="flex gap-2">
              {/* PRESENT */}
              <button
                onClick={() => setPresence(e.id_etudiant, "present")}
                className={`px-4 py-2 rounded-lg font-bold ${
                  e.presence === "present"
                    ? "bg-green-600 text-white"
                    : "bg-green-200"
                }`}
              >
                P
              </button>

              {/* RETARD */}
              <button
                onClick={() => setPresence(e.id_etudiant, "retard")}
                className={`px-4 py-2 rounded-lg font-bold ${
                  e.presence === "retard"
                    ? "bg-blue-600 text-white"
                    : "bg-blue-200"
                }`}
              >
                R
              </button>

              {/* ABSENT */}
              <button
                onClick={() => setPresence(e.id_etudiant, "absent")}
                className={`px-4 py-2 rounded-lg font-bold ${
                  e.presence === "absent"
                    ? "bg-red-600 text-white"
                    : "bg-red-200"
                }`}
              >
                A
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* COURS SUIVANT / PRÉCÉDENT */}
      <div className="flex justify-between mt-10 text-blue-700 font-semibold">
        <button onClick={() => navigate(`/enseignant/appel/${Number(id) - 1}`)}>
          ← Cours précédent
        </button>

        <button onClick={() => navigate(`/enseignant/appel/${Number(id) + 1}`)}>
          Cours suivant →
        </button>
      </div>

      {/* BOUTON SAUVEGARDE */}
      <button
        className="mt-10 w-full py-3 bg-black text-white text-lg rounded-xl hover:bg-gray-900"
      >
        Enregistrer l'appel
      </button>
    </div>
  );
}

export default AppelEnseignant;
