import { useEffect, useState } from 'react';
import useLowercaseEmail from '../../../hooks/useLowercaseEmail';
import useAsyncAction from '../../../hooks/useAsyncAction';
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CSpinner,
} from '@coreui/react';

const ModeratorForm = ({ onSave, onClose, visible = true, emailError = null, onEmailErrorClear }) => {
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
      if (onEmailErrorClear) onEmailErrorClear();
      setEmail(e);
      return;
    }
    setForm((f) => ({ ...f, [name]: value }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Please enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    run(() => onSave({ ...form, name: form.name.trim(), email: email.trim() }));
  };

  return (
    <CModal visible={visible} onClose={onClose} backdrop>
      <CModalHeader>
        <CModalTitle>Add Moderator</CModalTitle>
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
              style={emailError ? { borderColor: '#dc3545' } : {}}
            />
            {errors.email && <span className="text-danger small">{errors.email}</span>}
            {emailError && (
              <span style={{ color: '#dc3545', fontSize: '0.85rem', marginTop: 2, display: 'block' }}>
                {emailError}
              </span>
            )}
          </label>
          <label>
            Password
            <input name="password" type="password" value={form.password} onChange={handleChange} />
            {errors.password && <span className="text-danger small">{errors.password}</span>}
          </label>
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
