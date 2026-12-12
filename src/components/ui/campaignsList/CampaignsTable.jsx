import React, { useState, useEffect, useMemo, useContext, forwardRef, useImperativeHandle } from "react";
import '../donors/donors.css';
import DeleteConfirm from '../donors/DeleteConfirm';
import CampaignForm from './CampaignForm';
import StatusBadge from '../shared/statusBadge/StatusBadge';
import ActionAlert from '../shared/actionAlert/ActionAlert';
import { LoadingMessage, LoadError } from '../shared/loadState/LoadState';
import { getBloodRequests, formatBloodType, formatCampaignDate, canEditCampaign, updateBloodRequest, deleteBloodRequest, createBloodRequest } from "./campaigns.services";
import AuthContext from "../../../services/authContext/AuthContext";
import { ROLES } from "../../../services/authContext/auth.utils";

const CampaignsTable = forwardRef((props, ref) => {
  const { isAuthenticated, role } = useContext(AuthContext);
  const isAdmin = isAuthenticated && role === ROLES.ADMIN;
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showDelete, setShowDelete] = useState(false);
  const [sortKey, setSortKey] = useState('requestDate');
  const [sortDir, setSortDir] = useState('desc');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getBloodRequests()
      .then((data) => { if (!cancelled) { setCampaigns(data); setError(null); } })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [reloadKey]);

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

  const handleAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  useImperativeHandle(ref, () => ({ handleAdd }));

  const handleEdit = (campaign) => {
    setEditing(campaign);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    const campaign = campaigns.find((x) => x.requestId === id);
    setDeleteTarget(campaign);
    setShowDelete(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteBloodRequest(deleteTarget.requestId);
      setCampaigns((c) => c.filter((x) => x.requestId !== deleteTarget.requestId));
      setActionError(null);
    } catch (err) {
      setActionError(err.message);
      // Puede que otro la haya cambiado: se vuelve a pedir la lista.
      setReloadKey((k) => k + 1);
    }
    setShowDelete(false);
    setDeleteTarget(null);
  };

  // Un error lo muestra CampaignForm, sin cerrarse.
  const handleSave = async (formData) => {
    if (editing) {
      const res = await updateBloodRequest(editing.requestId, formData);
      const updated = res.data ?? res;
      setCampaigns((c) =>
        c.map((x) => (x.requestId === editing.requestId ? updated : x))
      );
    } else {
      const res = await createBloodRequest(formData);
      const created = res.data ?? res;
      setCampaigns((c) => [...c, created]);
    }
    setShowForm(false);
  };

  const sorted = useMemo(() => {
    const copy = [...campaigns];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'requestDate') {
        cmp = new Date(a.requestDate) - new Date(b.requestDate);
      } else {
        const valA = (a[sortKey] || '').toString().toLowerCase();
        const valB = (b[sortKey] || '').toString().toLowerCase();
        cmp = valA.localeCompare(valB);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [campaigns, sortKey, sortDir]);

  if (loading) return <LoadingMessage>Loading campaigns...</LoadingMessage>;
  if (error) return <LoadError title="Couldn't load the campaigns." message={error} onRetry={() => setReloadKey((k) => k + 1)} />;

  return (
    <div className="donors-container">
      <ActionAlert message={actionError} onClose={() => setActionError(null)} />
      <table className="donors-table">
        <thead>
          <tr>
            <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleSort('requesterName')}>
              Entity{sortIndicator('requesterName')}
            </th>
            <th>Blood Types</th>
            <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleSort('requestDate')}>
              Date{sortIndicator('requestDate')}
            </th>
            <th>Location</th>
            <th>Registered Donors</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((c) => (
            <tr key={c.requestId}>
              <td data-label="Entity">{c.requesterName}</td>
              <td data-label="Blood Types">{c.bloodTypesNeeded.map(formatBloodType).join(', ')}</td>
              <td data-label="Date">{formatCampaignDate(c.requestDate)}</td>
              <td data-label="Location">{c.address}</td>
              <td data-label="Registered Donors">{c.targetUnits - c.remainingUnits} / {c.targetUnits}</td>
              <td data-label="Status"><StatusBadge status={c.requestStatus} /></td>
              <td data-label="Actions">
                {/* Una campaña vencida, cancelada o que ya pasó no se puede editar ni cancelar. */}
                {canEditCampaign(c) && (
                  <div className="row-actions">
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => handleEdit(c)}>
                      Edit
                    </button>
                    {isAdmin && (
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c.requestId)}>
                        Cancel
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
        itemName={deleteTarget ? `the campaign of ${deleteTarget.requesterName} on ${formatCampaignDate(deleteTarget.requestDate)}` : 'this campaign'}
        title="Confirm Cancel"
        actionLabel="Cancel Campaign"
        actionVerb="cancel"
        details="Registered donors will be notified by email."
      />

      {showForm && (
        <CampaignForm
          visible={showForm}
          initial={editing}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
});

export default CampaignsTable;
