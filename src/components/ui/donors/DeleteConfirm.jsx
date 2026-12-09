import { CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter, CButton, CSpinner } from '@coreui/react';
import useAsyncAction from '../../../hooks/useAsyncAction';

const DeleteConfirm = ({ visible = false, onClose, onConfirm, itemName = 'this item', title = 'Confirm Delete', actionLabel = 'Delete', actionVerb = 'delete' }) => {
  const [pending, run] = useAsyncAction();

  return (
    <CModal visible={visible} onClose={onClose} backdrop>
      <CModalHeader>
        <CModalTitle>{title}</CModalTitle>
      </CModalHeader>
      <CModalBody>Are you sure you want to {actionVerb} {itemName}?</CModalBody>
      <CModalFooter>
        <CButton color="danger" onClick={() => run(onConfirm)} disabled={pending}>
          {pending && <CSpinner size="sm" className="me-2" aria-hidden="true" />}
          {actionLabel}
        </CButton>
        <CButton color="secondary" onClick={onClose}>
          Close
        </CButton>
      </CModalFooter>
    </CModal>
  );
};

export default DeleteConfirm;
