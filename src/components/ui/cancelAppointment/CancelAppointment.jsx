import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert, Button, Card, Spinner } from 'react-bootstrap';
import { cancelAppointment } from './cancel.services.js';
import useAsyncAction from '../../../hooks/useAsyncAction';
import usePageTitle from '../../../hooks/usePageTitle';
import logo from '../../../assets/hemalink_isotype.svg';

const INVALID_LINK_MESSAGE = 'This cancellation link is not valid. Please check that you opened the complete link from your email.';

// Resultados en los que reintentar no cambia nada: se muestra el aviso y se saca el botón.
const FINAL_ERRORS = {
  'Appointment is already cancelled.': { variant: 'info', message: 'This appointment was already cancelled. There is nothing else to do.' },
  'Blood request is not active.': { variant: 'warning', message: 'This campaign is no longer active, so the appointment cannot be cancelled.' },
  'Invalid cancellation token.': { variant: 'danger', message: INVALID_LINK_MESSAGE },
  'Blood request not found.': { variant: 'danger', message: INVALID_LINK_MESSAGE },
};

const toResult = (err) => {
  const known = FINAL_ERRORS[err.message];
  if (known) return { ...known, final: true };
  // Otro 400 es un link mal armado (por ejemplo, un id que no es un número).
  if (err.status === 400) return { variant: 'danger', message: INVALID_LINK_MESSAGE, final: true };
  if (err.network) return { variant: 'danger', message: err.message, final: false };
  return { variant: 'danger', message: "We couldn't cancel your appointment. Please try again in a few minutes.", final: false };
};

const CancelAppointment = () => {
  usePageTitle('Cancel appointment');
  const { bloodRequestId, cancellationToken } = useParams();
  const [result, setResult] = useState(null);
  const [pending, run] = useAsyncAction();

  const handleCancel = () => run(async () => {
    setResult(null);
    try {
      await cancelAppointment(bloodRequestId, cancellationToken);
      setResult({ variant: 'success', message: 'Your appointment was cancelled and the spot is now available for another donor.', final: true });
    } catch (err) {
      setResult(toResult(err));
    }
  });

  return (
    <main className="d-flex p-3 overflow-auto" style={{ height: '100dvh' }}>
      <Card className="m-auto w-100 text-center shadow-sm" style={{ maxWidth: 480 }}>
        <Card.Body className="p-4">
          <img src={logo} alt="HemaLink" className="mb-3" style={{ width: 64, height: 64 }} />
          <h1 className="fs-3 mb-3">Cancel appointment</h1>

          {result && <Alert variant={result.variant}>{result.message}</Alert>}

          {!result?.final && (
            <>
              <p>Are you sure you want to cancel your donation appointment? This can&apos;t be undone.</p>
              <Button variant="danger" className="w-100 mb-3 ms-0" onClick={handleCancel} disabled={pending}>
                {pending && <Spinner animation="border" size="sm" className="me-2" aria-hidden="true" />}
                Cancel my appointment
              </Button>
            </>
          )}

          <Link to="/">Back to campaigns</Link>
        </Card.Body>
      </Card>
    </main>
  );
};

export default CancelAppointment;
