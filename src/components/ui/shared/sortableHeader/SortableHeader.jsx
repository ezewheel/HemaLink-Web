// Encabezado de columna ordenable: un botón, para que también se pueda ordenar con el teclado.
const SortableHeader = ({ label, column, sortKey, sortDir, onSort }) => {
  const active = sortKey === column;
  const indicator = !active ? '\u2195' : sortDir === 'asc' ? '\u2191' : '\u2193';

  return (
    <th aria-sort={active ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}>
      <button type="button" className="sort-button" onClick={() => onSort(column)}>
        {label} <span aria-hidden="true">{indicator}</span>
      </button>
    </th>
  );
};

export default SortableHeader;
