import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Button, Alert, Spinner } from "react-bootstrap";
import AuthContext from "../../../services/authContext/AuthContext.js";
import { ROLES } from "../../../services/authContext/auth.utils.js";
import { SESSION_EXPIRED_MESSAGE } from "../../../services/authFetch.js";
import useLowercaseEmail from "../../../hooks/useLowercaseEmail";
import useAsyncAction from "../../../hooks/useAsyncAction";
import logo from "../../../assets/hemalink_isotype.png";

const PENDING_ERROR = "Requester account is not accepted yet.";

const DEMO_PASSWORD = "Demo1234!";
const DEMO_ACCOUNTS = [
  { role: "Admin", email: "admin@example.com" },
  { role: "Moderator", email: "mod@example.com" },
  { role: "Requester", email: "heca@example.com" },
  { role: "Pending requester", email: "centenario@example.com" },
];

const Login = () => {
  const [username, setUsername] = useLowercaseEmail("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [showPending, setShowPending] = useState(false);
  const [pending, run] = useAsyncAction();
  const { login, setModalView, sessionExpired } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setShowPending(false);
    const res = await run(() => login(username, password));
    if (!res) return;
    if (res.ok) {
      navigate(res.role === ROLES.REQUESTER ? "/your-campaigns" : "/");
    } else if (Array.isArray(res.errors) && res.errors.includes(PENDING_ERROR)) {
      setShowPending(true);
    } else {
      setError(res.message || res.errors?.[0] || "Invalid credentials");
    }
  };

  const fillDemoAccount = (email) => {
    setUsername(email);
    setPassword(DEMO_PASSWORD);
    setError(null);
    setShowPending(false);
  };

  return (
    <div>
      <div className="text-center mb-4">
        <img src={logo} alt="HemaLink" style={{ width: 64, height: 64, marginBottom: 12 }} />
        <h4 id="auth-modal-title" style={{ fontWeight: 700 }}>Welcome to HemaLink</h4>
        <p className="text-muted" style={{ fontSize: '0.9rem' }}>Sign in to manage your campaigns and donations</p>
      </div>

      {sessionExpired && !error && !showPending && <Alert variant="warning">{SESSION_EXPIRED_MESSAGE}</Alert>}
      {showPending && (
        <Alert variant="warning">
          Your account is still pending approval by a moderator. You will be able to log in once it has been approved.
        </Alert>
      )}
      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleLogin}>
        <Form.Group className="mb-2" controlId="formUser">
          <Form.Label visuallyHidden>Email</Form.Label>
          <Form.Control
            type="text"
            placeholder="Email"
            autoComplete="username"
            value={username}
            onChange={setUsername}
            required
          />
        </Form.Group>
        <Form.Group className="mb-3" controlId="formPassword">
          <Form.Label visuallyHidden>Password</Form.Label>
          <Form.Control
            type="password"
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Form.Group>

        <div className="d-grid mb-3">
          <Button type="submit" variant="danger" className="ms-0" disabled={pending}>
            {pending && <Spinner animation="border" size="sm" className="me-2" aria-hidden="true" />}
            Sign In
          </Button>
        </div>

        <div className="text-center">
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>Don't have an account? </span>
          <a href="#" onClick={(e) => { e.preventDefault(); setModalView('register'); }}>Register as an Entity</a>
        </div>
      </Form>

      <div className="mt-4 p-3 rounded bg-body-tertiary" style={{ fontSize: '0.85rem' }}>
        <div className="fw-semibold mb-1">Demo accounts</div>
        <div className="text-muted mb-2">
          Password for all: <code className="text-body">{DEMO_PASSWORD}</code>. Click one to fill in the form.
        </div>
        <div className="d-grid gap-1">
          {DEMO_ACCOUNTS.map(({ role, email }) => (
            <Button
              key={email}
              variant="outline-secondary"
              size="sm"
              className="d-flex flex-wrap justify-content-between column-gap-2 ms-0"
              style={{ "--bs-btn-color": "var(--bs-body-color)" }}
              onClick={() => fillDemoAccount(email)}
            >
              <span>{role}</span>
              <span>{email}</span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Login;
