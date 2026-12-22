import React, { useState, useEffect, useMemo, useContext } from 'react';
import '../donors/donors.css';
import DeleteConfirm from '../donors/DeleteConfirm';
import StatusBadge from '../shared/statusBadge/StatusBadge';
import ActionAlert from '../shared/actionAlert/ActionAlert';
import { LoadingMessage, LoadError } from '../shared/loadState/LoadState';
import { getRequesters, getPendingRequesters, formatAdmissionStatus, ADMISSION_PENDING, ADMISSION_REJECTED, acceptRequester, rejectRequester, deleteRequester } from './entities.services';
import AuthContext from '../../../services/authContext/AuthContext';
import { ROLES } from '../../../services/authContext/auth.utils';
import useAsyncAction from '../../../hooks/useAsyncAction';
import { CSpinner } from '@coreui/react';
import { Form } from 'react-bootstrap';

const EntitiesTable = () => {
  const { isAuthenticated, role } = useContext(AuthContext);
  const isAdmin = isAuthenticated && role === ROLES.ADMIN;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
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
      setActionError(null);
      fetchData(filter);
    } catch (err) {
      setActionError(err.message);
      fetchData(filter);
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
      setActionError(null);
      fetchData(filter);
    } catch (err) {
      setActionError(err.message);
      fetchData(filter);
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

  if (loading) return <LoadingMessage>Loading entities...</LoadingMessage>;
  if (error) return <LoadError title="Couldn't load the entities." message={error} onRetry={() => fetchData(filter)} />;

  return (
    <div className="donors-container">
      <ActionAlert message={actionError} onClose={() => setActionError(null)} />
      <div className="donors-toolbar">
        <div className="toolbar-left">
          <label className="sort-label" htmlFor="entity-filter">Filter:</label>
          <Form.Select id="entity-filter" size="sm" className="w-auto" value={filter} onChange={handleFilterChange}>
            <option value="all">All Entities</option>
            <option value="pending">Pending Approval</option>
          </Form.Select>
        </div>
      </div>

      <table className="donors-table">
        <thead>
          <tr>
            <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleSort('name')}>
              Name{sortIndicator('name')}
            </th>
            <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleSort('email')}>
              Email{sortIndicator('email')}
            </th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((e) => (
            <tr key={e.id}>
              <td data-label="Name">{e.name}</td>
              <td data-label="Email">{e.email}</td>
              <td data-label="Status">
                <StatusBadge status={formatAdmissionStatus(e.admissionStatus)} />
              </td>
              <td data-label="Actions">
                {/* Un rechazo se puede corregir aprobando después; una entidad aprobada ya no se puede rechazar. */}
                {(e.admissionStatus === ADMISSION_PENDING || e.admissionStatus === ADMISSION_REJECTED || isAdmin) && (
                  <div className="row-actions">
                    {(e.admissionStatus === ADMISSION_PENDING || e.admissionStatus === ADMISSION_REJECTED) && (
                      <button className="btn btn-sm btn-outline-success" onClick={() => handleAccept(e.id)} disabled={pending}>
                        {spinnerFor(e.id, 'accept')}
                        Approve
                      </button>
                    )}
                    {e.admissionStatus === ADMISSION_PENDING && (
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleReject(e.id)} disabled={pending}>
                        {spinnerFor(e.id, 'reject')}
                        Reject
                      </button>
                    )}
                    {isAdmin && (
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(e.id)}>
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <DeleteConfirm
        visible={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={confirmDelete}
        itemName={deleteTarget ? deleteTarget.name : 'this entity'}
        details="Its upcoming campaigns will be cancelled and registered donors will be notified by email."
      />
    </div>
  );
};

export default EntitiesTable;
