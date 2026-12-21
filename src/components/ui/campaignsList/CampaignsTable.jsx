import React, { useState, useEffect, useMemo, useContext, forwardRef, useImperativeHandle } from "react";
import '../donors/donors.css';
import DeleteConfirm from '../donors/DeleteConfirm';
import CampaignForm from './CampaignForm';
import CampaignDonors from './CampaignDonors';
import StatusBadge from '../shared/statusBadge/StatusBadge';
import ActionAlert from '../shared/actionAlert/ActionAlert';
import StatusFilter from '../shared/statusFilter/StatusFilter';
import { LoadingMessage, LoadError } from '../shared/loadState/LoadState';
import { getAllBloodRequests, formatBloodType, formatCampaignDate, canEditCampaign, registeredDonors, updateBloodRequest, deleteBloodRequest, createBloodRequest } from "./campaigns.services";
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
  const [statusFilter, setStatusFilter] = useState([]);
  const [donorsOf, setDonorsOf] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getAllBloodRequests(statusFilter)
      .then((data) => { if (!cancelled) { setCampaigns(data); setError(null); } })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [statusFilter, reloadKey]);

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
      setActionError(null);
    } catch (err) {
      setActionError(err.message);
    }
    // La campaña cambia de estado, y otro pudo haberla cambiado: se vuelve a pedir la lista.
    setReloadKey((k) => k + 1);
    setShowDelete(false);
    setDeleteTarget(null);
  };

  // Un error lo muestra CampaignForm, sin cerrarse. Después de guardar se vuelve a pedir la lista,
  // que puede estar filtrada por estado.
  const handleSave = async (formData) => {
    if (editing) {
      await updateBloodRequest(editing.requestId, formData);
    } else {
      await createBloodRequest(formData);
    }
    setShowForm(false);
    setReloadKey((k) => k + 1);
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

  const content = loading ? (
    <LoadingMessage>Loading campaigns...</LoadingMessage>
  ) : error ? (
    <LoadError title="Couldn't load the campaigns." message={error} onRetry={() => setReloadKey((k) => k + 1)} />
  ) : !sorted.length ? (
    <p>{statusFilter.length ? 'No campaigns match this filter.' : 'There are no campaigns yet.'}</p>
  ) : (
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
              <td data-label="Registered Donors">{registeredDonors(c)} / {c.targetUnits}</td>
              <td data-label="Status"><StatusBadge status={c.requestStatus} /></td>
              <td data-label="Actions">
                <div className="row-actions">
                  {registeredDonors(c) > 0 && (
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => setDonorsOf(c)}>
                      View donors
                    </button>
                  )}
                  {/* Una campaña vencida, cancelada o que ya pasó no se puede editar ni cancelar. */}
                  {canEditCampaign(c) && (
                    <>
                      <button className="btn btn-sm btn-outline-secondary" onClick={() => handleEdit(c)}>
                        Edit
                      </button>
                      {isAdmin && (
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c.requestId)}>
                          Cancel
                        </button>
                      )}
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
  );

  return (
    <div className="donors-container">
      <StatusFilter selected={statusFilter} onChange={setStatusFilter} />
      <hr />
      <ActionAlert message={actionError} onClose={() => setActionError(null)} />
      {content}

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

      {donorsOf && <CampaignDonors campaign={donorsOf} asStaff onClose={() => setDonorsOf(null)} />}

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
