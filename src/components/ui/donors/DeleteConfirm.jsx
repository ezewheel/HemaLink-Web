import { CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter, CButton, CSpinner } from '@coreui/react';
import { useId } from 'react';
import useAsyncAction from '../../../hooks/useAsyncAction';

const DeleteConfirm = ({ visible = false, onClose, onConfirm, itemName = 'this item', title = 'Confirm Delete', actionLabel = 'Delete', actionVerb = 'delete', details = null }) => {
  const [pending, run] = useAsyncAction();
  const titleId = useId();

  return (
    <CModal visible={visible} onClose={onClose} backdrop aria-labelledby={titleId}>
      <CModalHeader>
        <CModalTitle id={titleId}>{title}</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <p className="mb-0">Are you sure you want to {actionVerb} {itemName}?</p>
        {details && <p className="text-muted small mt-2 mb-0">{details}</p>}
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={onClose}>
          Close
        </CButton>
        <CButton color="danger" onClick={() => run(onConfirm)} disabled={pending}>
          {pending && <CSpinner size="sm" className="me-2" aria-hidden="true" />}
          {actionLabel}
        </CButton>
      </CModalFooter>
    </CModal>
  );
};

export default DeleteConfirm;
