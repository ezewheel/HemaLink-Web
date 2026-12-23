import { REQUEST_STATUSES } from '../../campaignsList/campaigns.services';
import { RefreshingIndicator } from '../loadState/LoadState';

const filterClass = (active) => `btn btn-sm ms-0 ${active ? 'btn-primary' : 'btn-outline-secondary'}`;

// Botones para filtrar campañas por estado. Sin ninguno elegido, "All".
// `busy`: la tabla se está recargando; se muestra un spinner al final de la fila.
const StatusFilter = ({ selected, onChange, busy = false }) => {
  const toggle = (status) =>
    onChange(selected.includes(status) ? selected.filter((s) => s !== status) : [...selected, status]);

  return (
    <div className="d-flex flex-wrap gap-2 mt-3 mb-3">
      <button
        type="button"
        className={filterClass(!selected.length)}
        aria-pressed={!selected.length}
        onClick={() => onChange([])}
      >
        All
      </button>
      {REQUEST_STATUSES.map((s) => (
        <button
          key={s}
          type="button"
          className={filterClass(selected.includes(s))}
          aria-pressed={selected.includes(s)}
          onClick={() => toggle(s)}
        >
          {s}
        </button>
      ))}
      <RefreshingIndicator show={busy} />
    </div>
  );
};

export default StatusFilter;
