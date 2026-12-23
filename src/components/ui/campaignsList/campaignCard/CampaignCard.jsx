import { Card, Button, Badge, Modal, Form, ProgressBar, Spinner } from "react-bootstrap";
import { useContext, useId, useState } from "react";
import CIcon from "@coreui/icons-react";
import { cilCalendar, cilLocationPin } from "@coreui/icons";
import { signUpToDonate, formatBloodType, formatCampaignDate } from "../campaigns.services";
import useLowercaseEmail from "../../../../hooks/useLowercaseEmail";
import useAsyncAction from "../../../../hooks/useAsyncAction";
import AuthContext from "../../../../services/authContext/AuthContext";
import StatusBadge from "../../shared/statusBadge/StatusBadge";
import "./campaignCard.css";

// Teléfonos como se escriben habitualmente: "+54 9 341 555-1234", "(0341) 155-1234".
const PHONE_ALLOWED_CHARS = /[^\d+\s()-]/g;
const PHONE_FORMAT = /^\+?[\d\s()-]+$/;
const countDigits = (value) => value.replace(/\D/g, "").length;
// Sobre verde o amarillo, el texto blanco no se lee.
const DARK_TEXT_BADGES = ["success", "warning"];

const CampaignCard = ({
  id,
  requesterName,
  bloodTypesNeeded,
  requestDate,
  address,
  remainingUnits,
  targetUnits,
  requestStatus,
}) => {
  const { isAuthenticated } = useContext(AuthContext);
  const [show, setShow] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [email, setEmail, resetEmail] = useLowercaseEmail("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [localRemaining, setLocalRemaining] = useState(remainingUnits);
  const [localStatus, setLocalStatus] = useState(requestStatus);
  const [pending, run] = useAsyncAction();

  const openModal = () => setShow(true);
  const closeModal = () => {
    setShow(false);
    resetEmail();
    setFullName("");
    setPhone("");
    setErrors({});
    setSubmitted(false);
  };

  const validate = () => {
    const e = {};
    if (!fullName.trim()) e.fullName = "Name is required";
    if (!email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Please enter a valid email address";
    if (!phone.trim()) e.phone = "Phone is required";
    else if (!PHONE_FORMAT.test(phone.trim())) e.phone = "Enter a valid phone number, e.g. +54 9 341 555-1234";
    else if (countDigits(phone) < 6 || countDigits(phone) > 15) e.phone = "Phone must have between 6 and 15 digits";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setSubmitted(true);
    if (!validate()) return;
    await run(async () => {
      try {
        await signUpToDonate({
          bloodRequestId: id,
          donorName: fullName.trim(),
          donorEmail: email.trim(),
          donorPhone: phone.trim().replace(/\s+/g, " "),
        });
        const newRemaining = localRemaining - 1;
        setLocalRemaining(newRemaining);
        if (newRemaining <= 0) {
          setLocalStatus("Completed");
        }
        closeModal();
        setShowSuccess(true);
      } catch (err) {
        setErrors((prev) => ({ ...prev, api: err.message }));
      }
    });
  };
  const getBloodTypeColor = (bloodType) => {
    const colors = {
      "O+": "danger",
      "O-": "danger",
      "A+": "primary",
      "A-": "primary",
      "B+": "success",
      "B-": "success",
      "AB+": "warning",
      "AB-": "warning",
    };
    return colors[bloodType] || "dark";
  };

  const renderBloodType = (bt) => {
    const bg = getBloodTypeColor(formatBloodType(bt));
    return (
      <Badge key={bt} className="bloodtype-font" bg={bg} text={DARK_TEXT_BADGES.includes(bg) ? "dark" : undefined}>
        {formatBloodType(bt)}
      </Badge>
    );
  };
  const bookingTitleId = useId();
  const successTitleId = useId();

  const registered = targetUnits - localRemaining;

  return (
    <Card
      key={id}
      className="d-flex flex-column campaign-card"
    >
      <Card.Body className="d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-baseline gap-2 mb-2">
          <Card.Title className="mb-0">{requesterName}</Card.Title>
          <StatusBadge status={localStatus} />
        </div>
        <div className="d-flex flex-wrap gap-1 mb-3">
          {bloodTypesNeeded.map(renderBloodType)}
        </div>
        <div className="mb-3">
          <div className="d-flex align-items-center gap-2">
            <CIcon icon={cilCalendar} className="nav-icon" />
            {formatCampaignDate(requestDate)}
          </div>
          <div className="d-flex align-items-center gap-2">
            <CIcon icon={cilLocationPin} className="nav-icon" />
            {address}
          </div>
        </div>
        <div className="mt-auto">
          <div className="small mb-1">{registered} of {targetUnits} donors</div>
          {/* Con una barra hija, el nombre queda en el elemento con role="progressbar". */}
          <ProgressBar className="donors-progress">
            <ProgressBar
              now={registered}
              max={targetUnits}
              variant="danger"
              aria-label={`${registered} of ${targetUnits} donors registered`}
            />
          </ProgressBar>
        </div>
        {/* Solo para donantes: las cuentas (entidades y personal) no reservan turnos. */}
        {!isAuthenticated && (
          <Button
            variant={localStatus === "Completed" ? "secondary" : "danger"}
            className="w-100 ms-0 mt-3"
            onClick={openModal}
            disabled={localStatus === "Completed"}
          >
            {localStatus === "Completed" ? "Completed" : "I want to donate"}
          </Button>
        )}
      </Card.Body>

      <Modal show={show} onHide={closeModal} centered aria-labelledby={bookingTitleId}>
        <Modal.Header closeButton>
          <Modal.Title id={bookingTitleId}>Donate — {requesterName}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <div><strong>Date:</strong> {formatCampaignDate(requestDate)}</div>
            <div><strong>Location:</strong> {address}</div>
            <div className="d-flex align-items-center gap-2">
              <strong>Blood types needed:</strong>
              <div className="d-flex flex-wrap gap-1">
                {bloodTypesNeeded.map(renderBloodType)}
              </div>
            </div>
          </div>
          <Form onSubmit={handleSubmit} noValidate>
            <Form.Group className="mb-2" controlId="fullName">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                isInvalid={submitted && !!errors.fullName}
              />
              {submitted && errors.fullName && (
                <div className="text-danger small mt-1">{errors.fullName}</div>
              )}
            </Form.Group>

            <Form.Group className="mb-2" controlId="email">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={setEmail}
                isInvalid={submitted && !!errors.email}
              />
              {submitted && errors.email && (
                <div className="text-danger small mt-1">{errors.email}</div>
              )}
            </Form.Group>

            <Form.Group className="mb-2" controlId="phone">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="tel"
                placeholder="e.g. +54 9 341 555-1234"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(PHONE_ALLOWED_CHARS, ""))}
                isInvalid={submitted && !!errors.phone}
              />
              {submitted && errors.phone && (
                <div className="text-danger small mt-1">{errors.phone}</div>
              )}
            </Form.Group>

            <p className="text-muted small mt-3 mb-0">
              You'll receive a confirmation email with a link to cancel if you can't make it.
            </p>

            {errors.api && (
              <div className="text-danger small mt-2">{errors.api}</div>
            )}

            <div className="d-flex justify-content-end mt-3">
              <Button variant="secondary" onClick={closeModal} className="me-2">
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={pending}>
                {pending && <Spinner animation="border" size="sm" className="me-2" aria-hidden="true" />}
                Confirm booking
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={showSuccess} onHide={() => setShowSuccess(false)} centered aria-labelledby={successTitleId}>
        <Modal.Header closeButton>
          <Modal.Title id={successTitleId}>Booking confirmed</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Thank you! You'll receive a confirmation email shortly.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={() => setShowSuccess(false)}>
            OK
          </Button>
        </Modal.Footer>
      </Modal>
    </Card>
  );
};

export default CampaignCard;
