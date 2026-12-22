import { useState, useMemo, useEffect } from 'react';
import './donors.css';
import { getRequesters } from './donors.services.js';
import { LoadingMessage, LoadError } from '../shared/loadState/LoadState';
import SortableHeader from '../shared/sortableHeader/SortableHeader';

const DonorsTable = () => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getRequesters()
      .then((data) => { if (!cancelled) { setDonors(data); setError(null); } })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [reloadKey]);

  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };


  const sorted = useMemo(() => {
    const copy = [...donors];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'lastDonation') {
        cmp = new Date(a.lastDonation) - new Date(b.lastDonation);
      } else {
        const valA = (a[sortKey] || '').toString().toLowerCase();
        const valB = (b[sortKey] || '').toString().toLowerCase();
        cmp = valA.localeCompare(valB);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [donors, sortKey, sortDir]);

  if (loading) return <LoadingMessage>Loading donors...</LoadingMessage>;
  if (error) return <LoadError title="Couldn't load the donors." message={error} onRetry={() => setReloadKey((k) => k + 1)} />;
  if (!donors.length) return <p>No donors have booked an appointment yet.</p>;

  return (
    <div className="donors-container">
      <table className="donors-table">
        <thead>
          <tr>
            <SortableHeader label="Name" column="name" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
            <th>Email</th>
            <th>Phone</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((d, idx) => (
            <tr key={d.id || idx}>
              <td data-label="Name">{d.name || d.Name}</td>
              <td data-label="Email">{d.email || d.Email}</td>
              <td data-label="Phone">{d.phone || d.Phone}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DonorsTable;
