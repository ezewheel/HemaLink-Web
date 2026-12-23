import { useEffect, useId, useState } from 'react';
import useLowercaseEmail from '../../../hooks/useLowercaseEmail';
import useAsyncAction from '../../../hooks/useAsyncAction';
import { PASSWORD_HINT, PASSWORD_ERROR, isValidNewPassword } from '../../../services/password';
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CSpinner,
} from '@coreui/react';

const EMAIL_IN_USE = 'This email is already used.';

const ModeratorForm = ({ onSave, onClose, visible = true }) => {
  const titleId = useId();
  const hintId = useId();
  const [form, setForm] = useState({ name: '', password: '' });
  const [email, setEmail, resetEmail] = useLowercaseEmail('');
  const [errors, setErrors] = useState({});
  const [pending, run] = useAsyncAction();

  useEffect(() => {
    if (visible) {
      setForm({ name: '', password: '' });
      resetEmail();
      setErrors({});
    }
  }, [visible, resetEmail]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'email') {
      setErrors((prev) => ({ ...prev, email: undefined }));
      setEmail(e);
      return;
    }
    setForm((f) => ({ ...f, [name]: value }));
    if (name === 'password') setErrors((prev) => ({ ...prev, password: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Please enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    else if (!isValidNewPassword(form.password)) e.password = PASSWORD_ERROR;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    // Si la API lo rechaza, el formulario queda abierto con el motivo.
    run(async () => {
      try {
        await onSave({ ...form, name: form.name.trim(), email: email.trim() });
      } catch (err) {
        if (Array.isArray(err.errors) && err.errors.includes(EMAIL_IN_USE)) {
          setErrors((prev) => ({ ...prev, email: 'This email is already in use.' }));
        } else {
          setErrors((prev) => ({ ...prev, api: err.message }));
        }
      }
    });
  };

  return (
    <CModal visible={visible} onClose={onClose} backdrop aria-labelledby={titleId}>
      <CModalHeader>
        <CModalTitle id={titleId}>Add Moderator</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <form id="moderator-form" onSubmit={submit} className="donor-form" noValidate>
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} />
            {errors.name && <span className="text-danger small">{errors.name}</span>}
          </label>
          <label>
            Email
            <input
              name="email"
              type="email"
              value={email}
              onChange={handleChange}
              style={errors.email ? { borderColor: '#dc3545' } : {}}
            />
            {errors.email && <span className="text-danger small">{errors.email}</span>}
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
              aria-describedby={hintId}
              style={errors.password ? { borderColor: '#dc3545' } : {}}
            />
            <span id={hintId} className={`small ${errors.password ? 'text-danger' : 'text-muted'}`}>
              {errors.password ?? PASSWORD_HINT}
            </span>
          </label>
          {errors.api && <div className="text-danger small" role="alert">{errors.api}</div>}
        </form>
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" onClick={onClose}>
          Cancel
        </CButton>
        {/* Fuera del <form>, pero asociado a él: Enter en cualquier campo también guarda. */}
        <CButton color="primary" type="submit" form="moderator-form" disabled={pending}>
          {pending && <CSpinner size="sm" className="me-2" aria-hidden="true" />}
          Save
        </CButton>
      </CModalFooter>
    </CModal>
  );
};

export default ModeratorForm;
