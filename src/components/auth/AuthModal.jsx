import { useContext } from "react";
import { Modal } from "react-bootstrap";
import AuthContext from "../../services/authContext/AuthContext";
import LoginForm from "./login/LoginForm";
import RegisterForm from "./register/RegisterForm";

const AuthModal = () => {
	const { showAuthModal, setShowAuthModal, modalView, setModalView, isAuthenticated } = useContext(AuthContext);

	// Con sesión no se muestra: se calcula en el render, sin cambiar el estado mientras se dibuja.
	// Al terminar de cerrarse vuelve al login, para que la próxima vez no abra en el registro.
	return (
		<Modal
			show={showAuthModal && !isAuthenticated}
			onHide={() => setShowAuthModal(false)}
			onExited={() => setModalView("login")}
			centered
			aria-labelledby="auth-modal-title"
		>
			<Modal.Body style={{ padding: '2rem' }}>
				{modalView === "login" ? <LoginForm /> : <RegisterForm />}
			</Modal.Body>
		</Modal>
	);
};

export default AuthModal;

