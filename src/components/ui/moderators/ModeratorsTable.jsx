import { useState, useEffect, useCallback, useContext, useMemo, forwardRef, useImperativeHandle } from 'react';
import '../donors/donors.css';
import ModeratorForm from './ModeratorForm';
import PromoteConfirm from './PromoteConfirm';
import DeleteConfirm from '../donors/DeleteConfirm';
import { LoadingMessage, LoadError } from '../shared/loadState/LoadState';
import AuthContext from '../../../services/authContext/AuthContext';
import { ROLES } from '../../../services/authContext/auth.utils';
import {
  getModerators,
  getAdmins,
  createModerator,
  deleteModerator,
  promoteModerator,
} from './moderators.services';

const ModeratorsTable = forwardRef((props, ref) => {
  const { isAuthenticated, role } = useContext(AuthContext);
  const isAdmin = isAuthenticated && role === ROLES.ADMIN;
  const [moderators, setModerators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [sortKey, setSortKey] = useState('type');
  const [sortDir, setSortDir] = useState('asc');

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sortIndicator = (key) => {
    if (sortKey !== key) return ' ↕';
    return sortDir === 'asc' ? ' ↑' : ' ↓';
  };

  const sortedModerators = useMemo(() => {
    const list = [...moderators];
    list.sort((a, b) => {
      const valA = (a[sortKey] || '').toLowerCase();
      const valB = (b[sortKey] || '').toLowerCase();
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }, [moderators, sortKey, sortDir]);

  const [showForm, setShowForm] = useState(false);
  const [emailError, setEmailError] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showDelete, setShowDelete] = useState(false);

  const [promoteTarget, setPromoteTarget] = useState(null);
  const [showPromote, setShowPromote] = useState(false);

  const fetchModerators = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [modsData, adminsData] = await Promise.all([
        getModerators(),
        getAdmins(),
      ]);
      const mods = (Array.isArray(modsData) ? modsData : []).map((m) => ({ ...m, type: 'Moderator' }));
      const admins = (Array.isArray(adminsData) ? adminsData : []).map((a) => ({ ...a, type: 'Admin' }));
      setModerators([...admins, ...mods]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModerators();
  }, [fetchModerators]);

  const handleAdd = () => {
    setEmailError(null);
    setShowForm(true);
  };

  useImperativeHandle(ref, () => ({ handleAdd }));

  const handleSave = async (form) => {
    try {
      setEmailError(null);
      await createModerator(form);
      setShowForm(false);
      fetchModerators();
    } catch (err) {
      if (Array.isArray(err.errors) && err.errors.includes('This email is already used.')) {
        setEmailError('This email is already in use.');
      } else {
        alert(err.message);
      }
    }
  };

  const handleDelete = (mod) => {
    setDeleteTarget(mod);
    setShowDelete(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteModerator(deleteTarget.id);
      setShowDelete(false);
      setDeleteTarget(null);
      fetchModerators();
    } catch (err) {
      alert(err.message);
    }
  };

  const handlePromote = (mod) => {
    setPromoteTarget(mod);
    setShowPromote(true);
  };

  const confirmPromote = async () => {
    if (!promoteTarget) return;
    try {
      await promoteModerator(promoteTarget.email);
      setShowPromote(false);
      setPromoteTarget(null);
      fetchModerators();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <LoadingMessage>Loading moderators and admins...</LoadingMessage>;
  if (error) return <LoadError title="Couldn't load the moderators." message={error} onRetry={fetchModerators} />;

  return (
    <div className="donors-container">
      <table className="donors-table">
        <thead>
          <tr>
            <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleSort('name')}>
              Name{sortIndicator('name')}
            </th>
            <th>Email</th>
            <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleSort('type')}>
              Type{sortIndicator('type')}
            </th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedModerators.map((m) => (
            <tr key={`${m.type}-${m.id}`}>
              <td data-label="Name">{m.name}</td>
              <td data-label="Email">{m.email}</td>
              <td data-label="Type">{m.type}</td>
              <td data-label="Actions">
                {m.type === 'Moderator' && (
                  <div className="row-actions">
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => handlePromote(m)}>
                      Promote
                    </button>
                    {isAdmin && (
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(m)}>
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </td>
            </tr>
          ))}
          {sortedModerators.length === 0 && (
            <tr>
              <td colSpan="4" style={{ textAlign: 'center' }}>
                No moderators or admins found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {showForm && (
        <ModeratorForm
          visible={showForm}
          onClose={() => { setEmailError(null); setShowForm(false); }}
          onSave={handleSave}
          emailError={emailError}
          onEmailErrorClear={() => setEmailError(null)}
        />
      )}

      <DeleteConfirm
        visible={showDelete}
        onClose={() => {
          setShowDelete(false);
          setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        itemName={deleteTarget ? deleteTarget.name : 'this moderator'}
      />

      <PromoteConfirm
        visible={showPromote}
        onClose={() => {
          setShowPromote(false);
          setPromoteTarget(null);
        }}
        onConfirm={confirmPromote}
        moderatorName={promoteTarget ? promoteTarget.name : 'this moderator'}
      />
    </div>
  );
});

export default ModeratorsTable;
