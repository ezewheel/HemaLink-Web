import { useEffect, useId, useState } from 'react';
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CSpinner,
} from '@coreui/react';
import { Form } from 'react-bootstrap';
import { ALL_BLOOD_TYPES, formatBloodType, toCampaignInputValue, fromCampaignInputValue, registeredDonors } from './campaigns.services';
import { getRequesters, ADMISSION_ACCEPTED } from '../entities/entities.services';
import useAsyncAction from '../../../hooks/useAsyncAction';

const CampaignForm = ({ initial = null, onSave, onClose, visible = true, hideRequester = false }) => {
  const titleId = useId();
  const isEditing = !!initial;
  const showRequester = !isEditing && !hideRequester;
  const [form, setForm] = useState({
    requesterId: '',
    requestDate: '',
    address: '',
    bloodTypesNeeded: [],
    targetUnits: 1,
  });
  const [errors, setErrors] = useState({});
  const [requesters, setRequesters] = useState([]);
  const [requestersError, setRequestersError] = useState(null);
  const [pending, run] = useAsyncAction();

  useEffect(() => {
    if (showRequester) {
      getRequesters()
        // Solo las entidades aceptadas pueden tener campañas (la API rechaza las demás).
        .then((data) => setRequesters(data.filter((r) => r.admissionStatus === ADMISSION_ACCEPTED)))
        .catch((err) => { setRequesters([]); setRequestersError(err.message); });
    }
  }, [showRequester]);

  useEffect(() => {
    if (initial) {
      setForm({
        requesterId: '',
        requestDate: toCampaignInputValue(initial.requestDate),
        address: initial.address || '',
        bloodTypesNeeded: initial.bloodTypesNeeded || [],
        targetUnits: initial.targetUnits ?? 1,
      });
    } else {
      setForm({ requesterId: '', requestDate: '', address: '', bloodTypesNeeded: [], targetUnits: 1 });
    }
    setErrors({});
  }, [initial]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === 'targetUnits' ? Number(value) : value }));
  };

  const toggleBloodType = (bt) => {
    setForm((f) => {
      const current = f.bloodTypesNeeded;
      return {
        ...f,
        bloodTypesNeeded: current.includes(bt)
          ? current.filter((t) => t !== bt)
          : [...current, bt],
      };
    });
  };

  // La API avisa por email a los anotados si cambia la fecha o el lugar: se lo anticipa a quien edita.
  const donorsToNotify = isEditing ? registeredDonors(initial) : 0;
  const changesWhenOrWhere = isEditing && (
    form.requestDate !== toCampaignInputValue(initial.requestDate) || form.address.trim() !== (initial.address || '').trim()
  );

  const validate = () => {
    const e = {};
    if (showRequester && !form.requesterId) e.requesterId = 'Select a requester';
    const requestDate = fromCampaignInputValue(form.requestDate);
    if (!form.requestDate) e.requestDate = 'Date is required';
    else if (!requestDate) e.requestDate = 'Enter a valid date and time';
    else if (requestDate < new Date()) e.requestDate = 'Date cannot be in the past';
    if (!form.address.trim()) e.address = 'Address is required';
    if (!form.bloodTypesNeeded.length) e.bloodTypesNeeded = 'Select at least one blood type';
    if (!form.targetUnits || form.targetUnits < 1) e.targetUnits = 'Must be at least 1';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      requestDate: fromCampaignInputValue(form.requestDate).toISOString(),
      address: form.address.trim(),
      bloodTypesNeeded: form.bloodTypesNeeded,
      targetUnits: form.targetUnits,
    };
    if (showRequester) payload.requesterId = Number(form.requesterId);
    // Si la API rechaza el cambio, el formulario queda abierto con lo cargado y el motivo.
    run(async () => {
      try {
        await onSave(payload);
      } catch (err) {
        setErrors((prev) => ({ ...prev, api: err.message }));
      }
    });
  };

  return (
    <CModal visible={visible} onClose={onClose} backdrop aria-labelledby={titleId}>
      <CModalHeader>
        <CModalTitle id={titleId}>{initial ? 'Edit Campaign' : 'New Campaign'}</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <form id="campaign-form" onSubmit={submit} className="donor-form" noValidate>
          {showRequester && (
            <label>
              Requester
              <Form.Select
                name="requesterId"
                value={form.requesterId}
                onChange={handleChange}
              >
                <option value="">-- Select a requester --</option>
                {requesters.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </Form.Select>
              {requestersError && <span className="text-danger small">Couldn't load the entities. {requestersError}</span>}
              {errors.requesterId && <span className="text-danger small">{errors.requesterId}</span>}
            </label>
          )}
          <label>
            Date
            <input
              type="datetime-local"
              name="requestDate"
              value={form.requestDate}
              onChange={handleChange}
              min={toCampaignInputValue(new Date().toISOString())}
              aria-describedby="campaign-date-help"
            />
            <span id="campaign-date-help" className="text-muted small">Argentina time (UTC−3), as donors see it.</span>
            {errors.requestDate && <span className="text-danger small">{errors.requestDate}</span>}
          </label>
          <label>
            Address
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Campaign address"
            />
            {errors.address && <span className="text-danger small">{errors.address}</span>}
          </label>
          <label>
            Target Donors
            <input
              type="number"
              name="targetUnits"
              min="1"
              value={form.targetUnits}
              onChange={handleChange}
            />
            {errors.targetUnits && <span className="text-danger small">{errors.targetUnits}</span>}
          </label>
          <label>Blood Types Needed</label>
          <div className="d-flex flex-wrap gap-2 mb-2">
            {ALL_BLOOD_TYPES.map((bt) => (
              <button
                key={bt}
                type="button"
                className={`btn btn-sm ${form.bloodTypesNeeded.includes(bt) ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => toggleBloodType(bt)}
              >
                {formatBloodType(bt)}
              </button>
            ))}
          </div>
          {errors.bloodTypesNeeded && <span className="text-danger small">{errors.bloodTypesNeeded}</span>}
          {donorsToNotify > 0 && changesWhenOrWhere && (
            <div className="alert alert-warning small mt-2 mb-0" role="status">
              {donorsToNotify === 1 ? 'The registered donor' : `The ${donorsToNotify} registered donors`} will be notified of the new date or address by email when you save.
            </div>
          )}
          {errors.api && <div className="text-danger small mt-2" role="alert">{errors.api}</div>}
        </form>
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={onClose}>
          Cancel
        </CButton>
        {/* Fuera del <form>, pero asociado a él: Enter en cualquier campo también guarda. */}
        <CButton color="primary" type="submit" form="campaign-form" disabled={pending}>
          {pending && <CSpinner size="sm" className="me-2" aria-hidden="true" />}
          Save
        </CButton>
      </CModalFooter>
    </CModal>
  );
};

export default CampaignForm;
