import './addButton.css';

// En escritorio es un botón con texto; en celular, un "+" flotante.
const AddButton = ({ label, onClick }) => (
  <button type="button" className="btn btn-primary btn-sm btn-add" onClick={onClick} aria-label={label}>
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
    <span className="btn-add-label">{label}</span>
  </button>
);

export default AddButton;
