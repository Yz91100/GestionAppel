import { useState, useEffect } from 'react';
import { getAllUtilisateurs, addUtilisateur, deleteUtilisateur } from '../services/utilisateursService';
import BackButton from './BackButton';
import { Trash2 } from 'lucide-react';

function UserManagement() {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const promotionsDisponibles = ['FISE1', 'FISE2', 'FISE3', 'BACHELOR'];

  
  // État du formulaire
  const [formData, setFormData] = useState({
    login: '',
    mot_de_passe: '',
    role: 'enseignant',
    nom: '',
    prenom: '',
    email: '',
    promotion: ''
  });
  
  // États pour la suppression
  const [deleting, setDeleting] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    loadUtilisateurs();
  }, []);

  const loadUtilisateurs = async () => {
    setLoading(true);
    try {
      const data = await getAllUtilisateurs();
      console.log('📥 Données reçues:', data, 'Type:', Array.isArray(data) ? 'Array' : typeof data);
      setUtilisateurs(data);
      setError('');
    } catch (err) {
      setError('Erreur lors du chargement des utilisateurs');
      console.error('❌ Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (name === 'role' && value !== 'scolarite') {
    setFormData(prev => ({
      ...prev,
      promotion: ''
    }));
  }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    
    if (!formData.login || !formData.mot_de_passe || !formData.role || !formData.nom || !formData.prenom || !formData.email) {
      setError('Tous les champs sont requis');
      return;
    }

    if (formData.role === 'scolarite' && !formData.promotion) {
      setError('La promotion est obligatoire pour une scolarité');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const dataToSend = {
        ...formData,
        promotion: formData.role === 'scolarite' ? formData.promotion : undefined
      };
      await addUtilisateur(dataToSend);
      setSuccess('✅ Utilisateur ajouté avec succès!');
      setFormData({
        login: '',
        mot_de_passe: '',
        role: 'enseignant',
        nom: '',
        prenom: '',
        email: '',
        promotion: ''
      });
      setTimeout(() => setSuccess(''), 3000);
      loadUtilisateurs();
    } catch (err) {
      setError(err.message || 'Erreur lors de l\'ajout de l\'utilisateur');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (user) => {
    setToDelete(user);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;

    try {
      setDeleting(toDelete.id_utilisateur);
      setError('');
      await deleteUtilisateur(toDelete.id_utilisateur);
      setSuccess(`✅ Utilisateur ${toDelete.prenom} ${toDelete.nom} supprimé!`);
      setShowDeleteModal(false);
      setTimeout(() => setSuccess(''), 3000);
      loadUtilisateurs();
    } catch (err) {
      setError(err.message || 'Erreur lors de la suppression');
    } finally {
      setDeleting(null);
    }
  };

  const getRoleLabel = (role) => {
    const roles = {
      'enseignant': 'Enseignant',
      'scolarite': 'Scolarité'
    };
    return roles[role] || role;
  };

  const getRoleBgColor = (role) => {
    const colors = {
      'enseignant': 'bg-blue-100 text-blue-800',
      'scolarite': 'bg-purple-100 text-purple-800'
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <BackButton />
        </div>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Gestion des Utilisateurs
          </h1>
          <p className="text-gray-600">
            Ajouter, consulter et supprimer des utilisateurs
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulaire d'ajout */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-6">
              <h2 className="text-lg font-semibold mb-4 text-gray-800">
                Ajouter un utilisateur
              </h2>
              <form onSubmit={handleAddUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prénom
                  </label>
                  <input
                    type="text"
                    name="prenom"
                    value={formData.prenom}
                    onChange={handleInputChange}
                    placeholder="Prénom"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom
                  </label>
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleInputChange}
                    placeholder="Nom"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Login
                  </label>
                  <input
                    type="text"
                    name="login"
                    value={formData.login}
                    onChange={handleInputChange}
                    placeholder="nom.prenom"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mot de passe
                  </label>
                  <input
                    type="password"
                    name="mot_de_passe"
                    value={formData.mot_de_passe}
                    onChange={handleInputChange}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rôle
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="enseignant">Enseignant</option>
                    <option value="scolarite">Scolarité</option>
                  </select>
                </div>

                {formData.role === 'scolarite' && (
                  <div className="animate-fadeIn">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Filière <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="promotion"
                      value={formData.promotion}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                      required={formData.role === 'scolarite'}
                    >
                      <option value="">-- Sélectionner une filière --</option>
                      {promotionsDisponibles.map(promo => (
                        <option key={promo} value={promo}>
                          {promo}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="mail@example.com"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  {loading ? 'Ajout en cours...' : 'Ajouter utilisateur'}
                </button>
              </form>
            </div>
          </div>

          {/* Liste des utilisateurs */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b">
                <h2 className="text-lg font-semibold text-gray-800">
                  Liste des utilisateurs ({utilisateurs.length})
                </h2>
              </div>

              {loading && !utilisateurs.length ? (
                <div className="p-12 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-4 text-gray-600">Chargement...</p>
                </div>
              ) : utilisateurs.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-gray-500 text-lg">Aucun utilisateur trouvé</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Utilisateur
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Login
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Rôle
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Filière
                        </th>
                        <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {utilisateurs.map((user) => (
                        <tr key={user.id_utilisateur} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900">
                              {user.prenom} {user.nom}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-600">
                            {user.login}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getRoleBgColor(user.role)}`}>
                              {getRoleLabel(user.role)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {user.promotion ? (
                              <span className="text-gray-700 font-medium">
                                {user.promotion}
                              </span>
                            ) : (
                              <span className="text-gray-400 italic">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleDeleteClick(user)}
                              disabled={deleting === user.id_utilisateur}
                              className="text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                            >
                              {deleting === user.id_utilisateur ? 'Suppression...' : 'Supprimer'}<Trash2 className="inline-block ml-1" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de confirmation de suppression */}
      {showDeleteModal && toDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Confirmer la suppression
            </h3>
            <p className="text-gray-600 mb-6">
              Êtes-vous sûr de vouloir supprimer l'utilisateur <strong>{toDelete.prenom} {toDelete.nom}</strong> ?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
              >
                Annuler
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting === toDelete.id_utilisateur}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg font-medium"
              >
                {deleting === toDelete.id_utilisateur ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserManagement;
