/*import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function AppelProfil() {
  const { id } = useParams(); // id_cours
  const navigate = useNavigate();

  const [etudiants, setEtudiants] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);

      // 🔹 Étudiants d'exemple (TA VERSION)
      setEtudiants([
        { id_etudiant: 1, nom: "Snow", prenom: "Jon", presence: "none" },
        { id_etudiant: 2, nom: "Stark", prenom: "Arya", presence: "none" },
        { id_etudiant: 3, nom: "Stark", prenom: "Sansa", presence: "none" },
        { id_etudiant: 4, nom: "Lannister", prenom: "Tyrion", presence: "none" },
      ]);

      setLoading(false);
    }

    load();
  }, [id]);

  const current = etudiants[index];

  function setPresence(status) {
    setEtudiants((prev) =>
      prev.map((e, i) => (i === index ? { ...e, presence: status } : e))
    );
  }

  async function handleSave() {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`http://localhost:3000/api/appel/${id}/enregistrer`, {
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

  return (
    <div className="max-w-xl mx-auto mt-12 px-4">
      <button
        onClick={() => navigate(`/enseignant/appel/${id}/mode`)}
        className="mb-4 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
      >
        ← Retour
      </button>

      {message && (
        <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-lg shadow">
          {message}
        </div>
      )}

      <h1 className="text-3xl font-bold mb-6 text-center">
        Appel — Étudiant {index + 1}/{etudiants.length}
      </h1>

      <div className="relative flex items-center justify-center mb-6">
        <button
          onClick={() => setIndex(index - 1)}
          disabled={index === 0}
          className="absolute left-0 p-3 rounded-full shadow bg-white hover:bg-gray-100 transition"
        >
          ←
        </button>

        <div className="w-56 h-72 bg-gray-200 rounded-xl shadow-inner flex items-center justify-center overflow-hidden">
          <span className="text-gray-500">Photo indisponible</span>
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
        className="w-full py-3 bg-black text-white rounded-xl hover:bg-gray-900 transition"
      >
        Enregistrer l'appel
      </button>

      <button
        onClick={() => navigate(`/enseignant/appel/${id}/recap`, { state: { etudiants } })}
        className="mt-4 w-full py-3 bg-blue-600 text-white text-lg rounded-xl shadow hover:bg-blue-700 transition"
      >
        Valider l'appel
      </button>
    </div>
  );
}

export default AppelProfil;*/



import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function AppelProfil() {
  const { id } = useParams(); // id_cours
  const navigate = useNavigate();

  const [etudiants, setEtudiants] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [idAppel, setIdAppel] = useState(null);
  const [appelStatut, setAppelStatut] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const token = localStorage.getItem("token");

      // 🔹 1) Récupérer idAppel depuis id cours
      const res = await fetch(`http://localhost:3000/api/appel/byCours/${id}`, {
        headers: { Authorization: "Bearer " + token }
      });
      const data = await res.json();

      setIdAppel(data.id_appel);

      // 🔹 2) Charger immédiatement les étudiants + présence stockée
      // 1. On normalise les valeurs reçues
      const normalizePresence = (p) => {
        if (!p) return "present";   // 👉 valeur par défaut
        if (p === "P") return "present";
        if (p === "R") return "retard";
        if (p === "A") return "absent";
        return p; // déjà en 'present' / 'retard' / 'absent'
        };

      // 2. On applique pour chaque étudiant
      setEtudiants(
        (data.data?.etudiants || []).map(e => ({
          ...e,
          presence: normalizePresence(e.presence)
        }))
      );
      setAppelStatut(data.data?.statut || null);

      setLoading(false);
    }

    load();
  }, [id]);


  const current = etudiants[index];

  function setPresence(status) {
    if (appelStatut === "valide") return; // interdit si validé

    setEtudiants((prev) =>
      prev.map((e, i) => (i === index ? { ...e, presence: status } : e))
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
        setTimeout(() => setMessage(""), 2500);
        return;
      }

      setMessage("✔ Appel enregistré !");
      setTimeout(() => setMessage(""), 2500);
    } catch (err) {
      setMessage("❌ Erreur serveur");
      setTimeout(() => setMessage(""), 2500);
    }
  }

  if (loading || etudiants.length === 0)
    return <p className="p-10">Chargement…</p>;

  return (
    <div className="max-w-xl mx-auto mt-12 px-4">

      <button
        onClick={() => navigate(`/enseignant/appel/${id}/mode`)}
        className="mb-4 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
      >
        ← Retour
      </button>

      {message && (
        <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-lg shadow">
          {message}
        </div>
      )}

      <h1 className="text-3xl font-bold mb-6 text-center">
        Appel — Étudiant {index + 1}/{etudiants.length}
      </h1>

      <div className="relative flex items-center justify-center mb-6">
        <button
          onClick={() => setIndex(index - 1)}
          disabled={index === 0}
          className="absolute left-0 p-3 rounded-full shadow bg-white hover:bg-gray-100 transition"
        >
          ←
        </button>

        <div className="w-56 h-72 bg-gray-200 rounded-xl shadow-inner flex items-center justify-center overflow-hidden">
          <span className="text-gray-500">Photo indisponible</span>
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
        className="w-full py-3 bg-black text-white rounded-xl hover:bg-gray-900 transition"
      >
        Enregistrer l'appel
      </button>

      <button
        onClick={() => navigate(`/enseignant/appel/${idAppel}/recap`, { state: { etudiants } })}
        className="mt-4 w-full py-3 bg-blue-600 text-white text-lg rounded-xl shadow hover:bg-blue-700 transition"
      >
        Valider l'appel
      </button>

    </div>
  );
}

export default AppelProfil;