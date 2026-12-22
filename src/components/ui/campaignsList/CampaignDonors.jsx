import { useEffect, useState } from 'react';
import { CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter, CButton } from '@coreui/react';
import { LoadingMessage, LoadError } from '../shared/loadState/LoadState';
import { getCampaignDonors, formatCampaignDate } from './campaigns.services';

// Los anotados de una campaña, con sus datos de contacto. La entidad ve solo los de sus campañas.
const CampaignDonors = ({ campaign, asStaff, onClose }) => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getCampaignDonors(campaign.requestId, asStaff)
      .then((data) => { if (!cancelled) { setDonors(data); setError(null); } })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [campaign.requestId, asStaff, reloadKey]);

  return (
    <CModal visible onClose={onClose} backdrop size="lg" aria-labelledby="campaign-donors-title">
      <CModalHeader>
        <CModalTitle id="campaign-donors-title">Registered donors</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <p className="text-muted small">
          {campaign.requesterName} · {formatCampaignDate(campaign.requestDate)} · {campaign.address}
        </p>
        {loading ? (
          <LoadingMessage>Loading donors...</LoadingMessage>
        ) : error ? (
          <LoadError title="Couldn't load the donors." message={error} onRetry={() => setReloadKey((k) => k + 1)} />
        ) : !donors.length ? (
          <p className="mb-0">No donors are registered for this campaign.</p>
        ) : (
          <div className="donors-container">
            <table className="donors-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                </tr>
              </thead>
              <tbody>
                {donors.map((d) => (
                  <tr key={d.email}>
                    <td data-label="Name">{d.name}</td>
                    <td data-label="Email"><a href={`mailto:${d.email}`}>{d.email}</a></td>
                    <td data-label="Phone"><a href={`tel:${d.phone.replace(/[^\d+]/g, '')}`}>{d.phone}</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={onClose}>Close</CButton>
      </CModalFooter>
    </CModal>
  );
};

export default CampaignDonors;
