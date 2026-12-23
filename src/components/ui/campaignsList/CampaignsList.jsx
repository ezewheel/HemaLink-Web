import { useState, useEffect, useContext, useRef } from "react";
import CampaignCard from "./campaignCard/CampaignCard.jsx";
import CampaignSearch from "./CampaignSearch.jsx";
import CampaignsTable from "./CampaignsTable.jsx";
import AddButton from "../shared/addButton/AddButton";
import { LoadingMessage, LoadError } from '../shared/loadState/LoadState';
import AuthContext from "../../../services/authContext/AuthContext";
import { ROLES } from "../../../services/authContext/auth.utils";
import usePageTitle from "../../../hooks/usePageTitle";
import { getBloodRequests } from "./campaigns.services";
import '../donors/donors.css';

// Para buscar sin importar tildes ni mayúsculas: "alvarez" encuentra "Álvarez" y "orono", "Oroño".
const normalizeSearch = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const CampaignsList = () => {
  const [search, setSearch] = useState("");
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isAuthenticated, role } = useContext(AuthContext);
  const tableRef = useRef(null);
  const [reloadKey, setReloadKey] = useState(0);
  const isCrudUser = isAuthenticated && role >= ROLES.MODERATOR;
  usePageTitle(isCrudUser ? "Campaigns" : "Donations");

  // Moderador y admin ven CampaignsTable, que pide sus propias campañas.
  useEffect(() => {
    if (isCrudUser) return;
    let cancelled = false;
    setLoading(true);
    getBloodRequests()
      .then((data) => { if (!cancelled) { setCampaigns(data); setError(null); } })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [reloadKey, isCrudUser]);

  const handleSearchChange = (searchValue) => {
    setSearch(searchValue);
  };

  if (isCrudUser) {
    return (
      <div className="mt-2 mx-4 campaigns-list-wrapper">
        <div className="page-title-row">
          <h1>Campaigns</h1>
          <AddButton label="New campaign" onClick={() => tableRef.current?.handleAdd()} />
        </div>
        <CampaignsTable ref={tableRef} />
      </div>
    );
  }

  const query = normalizeSearch(search.trim());
  const mappedCampaigns = campaigns
    .filter((c) =>
      normalizeSearch(c.requesterName).includes(query) ||
      normalizeSearch(c.address).includes(query)
    )
    .map((c) => (
      <CampaignCard
        key={c.requestId}
        id={c.requestId}
        requesterName={c.requesterName}
        bloodTypesNeeded={c.bloodTypesNeeded}
        requestDate={c.requestDate}
        address={c.address}
        remainingUnits={c.remainingUnits}
        targetUnits={c.targetUnits}
        requestStatus={c.requestStatus}
      />
    ));

  return (
    <div className="mt-2 mx-4 campaigns-list-wrapper">
      <h1>Donations</h1>
      {!isAuthenticated && (
        <p className="public-intro">
          HemaLink connects hospitals that need blood with people willing to donate.
          Choose a campaign and book your appointment, no account needed.
        </p>
      )}
      <CampaignSearch onSearch={handleSearchChange} search={search} />
      <hr />
      {loading ? (
        <LoadingMessage>Loading campaigns...</LoadingMessage>
      ) : error ? (
        <LoadError title="Couldn't load the campaigns." message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : (
      <section className="campaigns-list-container">
        {mappedCampaigns.length ? (
          mappedCampaigns
        ) : (
          <p>No campaigns found.</p>
        )}
      </section>
      )}
    </div>
  );
};

export default CampaignsList;
