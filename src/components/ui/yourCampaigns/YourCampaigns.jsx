import { useState, useEffect, useMemo } from 'react';
import { getOwnBloodRequests, formatBloodType, formatCampaignDate, REQUEST_STATUSES, canEditCampaign, createRequesterBloodRequest, updateRequesterBloodRequest, cancelRequesterBloodRequest } from '../campaignsList/campaigns.services';
import CampaignForm from '../campaignsList/CampaignForm';
import DeleteConfirm from '../donors/DeleteConfirm';
import AddButton from '../shared/addButton/AddButton';
import StatusBadge from '../shared/statusBadge/StatusBadge';
import ActionAlert from '../shared/actionAlert/ActionAlert';
import { LoadingMessage, LoadError } from '../shared/loadState/LoadState';
import '../donors/donors.css';

const filterClass = (active) => `btn btn-sm ms-0 ${active ? 'btn-primary' : 'btn-outline-secondary'}`;

const YourCampaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState([]);
  const [sortKey, setSortKey] = useState('requestDate');
  const [sortDir, setSortDir] = useState('desc');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [showCancel, setShowCancel] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [actionError, setActionError] = useState(null);

  const fetchCampaigns = (statuses) => {
    setLoading(true);
    getOwnBloodRequests(statuses)
      .then((data) => { setCampaigns(data); setError(null); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getOwnBloodRequests(statusFilter)
      .then((data) => { if (!cancelled) { setCampaigns(data); setError(null); } })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [statusFilter, reloadKey]);

  const toggleStatus = (s) => {
    setStatusFilter((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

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

  const handleAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleEdit = (campaign) => {
    setEditing(campaign);
    setShowForm(true);
  };

  const handleCancel = (campaign) => {
    setCancelTarget(campaign);
    setShowCancel(true);
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      await cancelRequesterBloodRequest(cancelTarget.requestId);
      setActionError(null);
      fetchCampaigns(statusFilter);
    } catch (err) {
      setActionError(err.message);
      fetchCampaigns(statusFilter);
    }
    setShowCancel(false);
    setCancelTarget(null);
  };

  // Un error lo muestra CampaignForm, sin cerrarse.
  const handleSave = async (payload) => {
    if (editing) {
      await updateRequesterBloodRequest(editing.requestId, payload);
    } else {
      await createRequesterBloodRequest(payload);
    }
    setShowForm(false);
    setEditing(null);
    fetchCampaigns(statusFilter);
  };

  return (
    <div className="mt-2 mx-4">
      <div className="page-title-row">
        <h1>Your Campaigns</h1>
        <AddButton label="New campaign" onClick={handleAdd} />
      </div>
      {/* Se monta en cada apertura: así "New campaign" arranca vacío. */}
      {showForm && (
        <CampaignForm
          visible={showForm}
          initial={editing}
          onClose={() => { setShowForm(false); setEditing(null); }}
          onSave={handleSave}
          hideRequester
        />
      )}
      <DeleteConfirm
        visible={showCancel}
        onClose={() => setShowCancel(false)}
        onConfirm={confirmCancel}
        itemName={cancelTarget ? `your campaign on ${formatCampaignDate(cancelTarget.requestDate)}` : 'this campaign'}
        title="Confirm Cancel"
        actionLabel="Cancel Campaign"
        actionVerb="cancel"
        details="Registered donors will be notified by email."
      />
      <div className="d-flex flex-wrap gap-2 mt-3 mb-3">
        <button
          type="button"
          className={filterClass(!statusFilter.length)}
          aria-pressed={!statusFilter.length}
          onClick={() => setStatusFilter([])}
        >
          All
        </button>
        {REQUEST_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            className={filterClass(statusFilter.includes(s))}
            aria-pressed={statusFilter.includes(s)}
            onClick={() => toggleStatus(s)}
          >
            {s}
          </button>
        ))}
      </div>
      <hr />
      <ActionAlert message={actionError} onClose={() => setActionError(null)} />
      {loading ? (
        <LoadingMessage>Loading your campaigns...</LoadingMessage>
      ) : error ? (
        <LoadError title="Couldn't load your campaigns." message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : !sorted.length ? (
        <p>{statusFilter.length ? 'No campaigns match this filter.' : 'You have no campaigns yet.'}</p>
      ) : (
        <div className="donors-container">
          <table className="donors-table">
            <thead>
              <tr>
                <th>Blood Types</th>
                <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => toggleSort('requestDate')}>
                  Date{sortIndicator('requestDate')}
                </th>
                <th>Address</th>
                <th>Registered Donors</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((c) => (
                <tr key={c.requestId}>
                  <td data-label="Blood Types">{c.bloodTypesNeeded.map(formatBloodType).join(', ')}</td>
                  <td data-label="Date">{formatCampaignDate(c.requestDate)}</td>
                  <td data-label="Address">{c.address}</td>
                  <td data-label="Registered Donors">{c.targetUnits - c.remainingUnits} / {c.targetUnits}</td>
                  <td data-label="Status">
                    <StatusBadge status={c.requestStatus} />
                  </td>
                  <td data-label="Actions">
                    {canEditCampaign(c) && (
                      <div className="row-actions">
                        <button className="btn btn-sm btn-outline-secondary" onClick={() => handleEdit(c)}>
                          Edit
                        </button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleCancel(c)}>
                          Cancel
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default YourCampaigns;
