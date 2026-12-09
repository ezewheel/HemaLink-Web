import React, { useState, useEffect, useMemo, useContext } from 'react';
import '../donors/donors.css';
import DeleteConfirm from '../donors/DeleteConfirm';
import { getRequesters, getPendingRequesters, formatAdmissionStatus, acceptRequester, rejectRequester, deleteRequester } from './entities.services';
import AuthContext from '../../../services/authContext/AuthContext';
import { ROLES } from '../../../services/authContext/auth.utils';
import useAsyncAction from '../../../hooks/useAsyncAction';
import { CSpinner } from '@coreui/react';

const EntitiesTable = () => {
  const { isAuthenticated, role } = useContext(AuthContext);
  const isAdmin = isAuthenticated && role === ROLES.ADMIN;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [filter, setFilter] = useState('all');
  const [pending, run] = useAsyncAction();
  const [busy, setBusy] = useState(null); // { id, action } del botón que se tocó

  const fetchData = (selectedFilter) => {
    setLoading(true);
    const fetcher = selectedFilter === 'pending' ? getPendingRequesters : getRequesters;
    fetcher()
      .then((data) => { setItems(data); setError(null); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData(filter);
  }, [filter]);

  const handleFilterChange = (e) => {
    setFilter(e.target.value);
  };

  const runAdmission = (id, action, request) => run(async () => {
    setBusy({ id, action });
    try {
      await request(id);
      fetchData(filter);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  });

  const handleAccept = (id) => runAdmission(id, 'accept', acceptRequester);
  const handleReject = (id) => runAdmission(id, 'reject', rejectRequester);

  const spinnerFor = (id, action) =>
    busy?.id === id && busy.action === action && <CSpinner size="sm" className="me-1" aria-hidden="true" />;

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sortIndicator = (key) => {
    if (sortKey !== key) return ' \u2195';
    return sortDir === 'asc' ? ' \u2191' : ' \u2193';
  };

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showDelete, setShowDelete] = useState(false);

  const handleDelete = (id) => {
    const it = items.find((x) => x.id === id);
    setDeleteTarget(it);
    setShowDelete(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRequester(deleteTarget.id);
      fetchData(filter);
    } catch (err) {
      setError(err.message);
    }
    setShowDelete(false);
    setDeleteTarget(null);
  };

  const sorted = useMemo(() => {
    const copy = [...items];
    copy.sort((a, b) => {
      const valA = (a[sortKey] || '').toString().toLowerCase();
      const valB = (b[sortKey] || '').toString().toLowerCase();
      const cmp = valA.localeCompare(valB);
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [items, sortKey, sortDir]);

  if (loading) return <p>Loading entities...</p>;
  if (error) return <p className="text-danger">Error: {error}</p>;

  return (
    <div className="donors-container">
      <div className="donors-toolbar">
        <div className="toolbar-left">
          <label className="sort-label">Filter:</label>
          <select value={filter} onChange={handleFilterChange}>
            <option value="all">All Entities</option>
            <option value="pending">Pending Approval</option>
          </select>
        </div>
      </div>

      <table className="donors-table">
        <thead>
          <tr>
            <th>ID</th>
            <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleSort('name')}>
              Name{sortIndicator('name')}
            </th>
            <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleSort('email')}>
              Email{sortIndicator('email')}
            </th>
            <th>Status</th>
            <th>Approval</th>
            {isAdmin && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {sorted.map((e) => (
            <tr key={e.id}>
              <td data-label="ID">{e.id}</td>
              <td data-label="Name">{e.name}</td>
              <td data-label="Email">{e.email}</td>
              <td data-label="Status">
                <span style={{
                  color: e.admissionStatus === 0 ? '#e6a817' : e.admissionStatus === 1 ? '#28a745' : e.admissionStatus === 2 ? '#dc3545' : 'inherit',
                  fontWeight: 600
                }}>
                  {formatAdmissionStatus(e.admissionStatus)}
                </span>
              </td>
              <td data-label="Approval">
                {e.admissionStatus === 0 && (
                  <>
                    <button className="btn small primary" onClick={() => handleAccept(e.id)} disabled={pending}>
                      {spinnerFor(e.id, 'accept')}
                      Approve
                    </button>
                    <button className="btn small danger" onClick={() => handleReject(e.id)} disabled={pending}>
                      {spinnerFor(e.id, 'reject')}
                      Reject
                    </button>
                  </>
                )}
              </td>
              {isAdmin && (
                <td data-label="Actions">
                  <button className="btn small danger" onClick={() => handleDelete(e.id)}>
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      <DeleteConfirm visible={showDelete} onClose={() => setShowDelete(false)} onConfirm={confirmDelete} itemName={deleteTarget ? deleteTarget.name : 'this entity'} />
    </div>
  );
};

export default EntitiesTable;
