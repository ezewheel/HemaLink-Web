import { useState, useMemo, useCallback } from 'react';
import { getOwnBloodRequests, formatBloodType, formatCampaignDate, canEditCampaign, registeredDonors, createRequesterBloodRequest, updateRequesterBloodRequest, cancelRequesterBloodRequest } from '../campaignsList/campaigns.services';
import CampaignForm from '../campaignsList/CampaignForm';
import CampaignDonors from '../campaignsList/CampaignDonors';
import DeleteConfirm from '../donors/DeleteConfirm';
import AddButton from '../shared/addButton/AddButton';
import StatusBadge from '../shared/statusBadge/StatusBadge';
import ActionAlert from '../shared/actionAlert/ActionAlert';
import StatusFilter from '../shared/statusFilter/StatusFilter';
import { LoadingMessage, LoadError } from '../shared/loadState/LoadState';
import useApiData from '../../../hooks/useApiData';
import usePageTitle from '../../../hooks/usePageTitle';
import '../donors/donors.css';
import SortableHeader from '../shared/sortableHeader/SortableHeader';

const YourCampaigns = () => {
  usePageTitle('Your Campaigns');
  const [statusFilter, setStatusFilter] = useState([]);
  const [sortKey, setSortKey] = useState('requestDate');
  const [sortDir, setSortDir] = useState('desc');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [showCancel, setShowCancel] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [donorsOf, setDonorsOf] = useState(null);

  const loadCampaigns = useCallback(() => getOwnBloodRequests(statusFilter), [statusFilter]);
  const { data, loading, refreshing, error, reload } = useApiData(loadCampaigns);
  const campaigns = useMemo(() => data ?? [], [data]);

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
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
      reload();
    } catch (err) {
      setActionError(err.message);
      reload();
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
    reload();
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
      {donorsOf && <CampaignDonors campaign={donorsOf} onClose={() => setDonorsOf(null)} />}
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
      <StatusFilter selected={statusFilter} onChange={setStatusFilter} busy={refreshing} />
      <hr />
      <ActionAlert message={actionError} onClose={() => setActionError(null)} />
      {loading ? (
        <LoadingMessage>Loading your campaigns...</LoadingMessage>
      ) : error ? (
        <LoadError title="Couldn't load your campaigns." message={error} onRetry={reload} />
      ) : !sorted.length ? (
        <p>{statusFilter.length ? 'No campaigns match this filter.' : 'You have no campaigns yet.'}</p>
      ) : (
        <div className="donors-container">
          <table className="donors-table" aria-busy={refreshing}>
            <thead>
              <tr>
                <th>Blood Types</th>
                <SortableHeader label="Date" column="requestDate" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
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
                  <td data-label="Registered Donors">{registeredDonors(c)} / {c.targetUnits}</td>
                  <td data-label="Status">
                    <StatusBadge status={c.requestStatus} />
                  </td>
                  <td data-label="Actions">
                    <div className="row-actions">
                      {registeredDonors(c) > 0 && (
                        <button className="btn btn-sm btn-outline-secondary" onClick={() => setDonorsOf(c)}>
                          View donors
                        </button>
                      )}
                      {canEditCampaign(c) && (
                        <>
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => handleEdit(c)}>
                            Edit
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleCancel(c)}>
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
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
