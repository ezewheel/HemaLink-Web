import { Alert } from 'react-bootstrap';

// Error de una acción (borrar, aprobar...): se muestra arriba de la tabla, sin reemplazarla.
const ActionAlert = ({ message, onClose }) =>
  message ? (
    <Alert variant="danger" dismissible onClose={onClose}>
      {message}
    </Alert>
  ) : null;

export default ActionAlert;
