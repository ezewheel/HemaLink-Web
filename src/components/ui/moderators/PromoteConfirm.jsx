import { CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter, CButton, CSpinner } from '@coreui/react';
import useAsyncAction from '../../../hooks/useAsyncAction';

const PromoteConfirm = ({ visible = false, onClose, onConfirm, moderatorName = 'this moderator' }) => {
  const [pending, run] = useAsyncAction();

  return (
    <CModal visible={visible} onClose={onClose} backdrop>
      <CModalHeader>
        <CModalTitle>Promote to Admin</CModalTitle>
      </CModalHeader>
      <CModalBody>
        Are you sure you want to promote <strong>{moderatorName}</strong> to Admin?
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={onClose}>
          Cancel
        </CButton>
        <CButton color="warning" onClick={() => run(onConfirm)} disabled={pending}>
          {pending && <CSpinner size="sm" className="me-2" aria-hidden="true" />}
          Promote
        </CButton>
      </CModalFooter>
    </CModal>
  );
};

export default PromoteConfirm;
