import { useEffect, useState } from 'react';
import { Spinner } from 'react-bootstrap';

// El servidor gratuito se apaga si nadie lo usa, y el primer pedido puede tardar cerca de un minuto.
const SLOW_AFTER_MS = 4000;

export const LoadingMessage = ({ children }) => {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status">
      {/* div y no p: el spinner es un div, y un div no puede ir dentro de un p. */}
      <div className="mb-1 d-flex align-items-center">
        <Spinner animation="border" size="sm" className="me-2" aria-hidden="true" />
        {children}
      </div>
      {slow && (
        <p className="text-muted small">
          The server is starting up after a period of inactivity. This can take up to a minute.
        </p>
      )}
    </div>
  );
};

// Al recargar una tabla que ya tiene datos: un spinner chico al lado de los filtros.
export const RefreshingIndicator = ({ show }) => (
  <span role="status" className="refreshing-indicator text-muted small">
    {show && (
      <>
        <Spinner animation="border" size="sm" className="me-1" aria-hidden="true" />
        Updating...
      </>
    )}
  </span>
);

export const LoadError = ({ title, message, onRetry }) => (
  <div role="alert">
    <p className="text-danger mb-2">
      <strong>{title}</strong> {message}
    </p>
    {onRetry && (
      <button type="button" className="btn btn-sm btn-outline-primary ms-0" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);
