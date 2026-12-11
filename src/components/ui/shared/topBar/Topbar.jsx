import { useContext } from "react";
import { Link } from "react-router-dom";
import CIcon from "@coreui/icons-react";
import { cilMoon, cilSun, cilUser } from "@coreui/icons";
import ThemeContext from "../../../../services/themeContext/ThemeContext";
import { THEME } from "../../../../services/themeContext/ThemeContext.const";
import AuthContext from "../../../../services/authContext/AuthContext";
import logo from "../../../../assets/hemalink_isotype.svg";

const Topbar = () => {
  const { theme, onChangeTheme } = useContext(ThemeContext);
  const { setShowAuthModal } = useContext(AuthContext);
  const isDark = theme === THEME.DARK;
  const themeLabel = isDark ? "Light Mode" : "Dark Mode";

  return (
    <header className="topbar noselect">
      <Link to="/" className="topbar-brand">
        <img src={logo} alt="" className="topbar-logo" />
        HemaLink
      </Link>
      <div className="topbar-actions">
        <button
          type="button"
          className="topbar-action"
          onClick={() => onChangeTheme()}
          aria-label={themeLabel}
          title={themeLabel}
        >
          <CIcon icon={isDark ? cilSun : cilMoon} className="topbar-icon" />
          <span className="topbar-label">{themeLabel}</span>
        </button>
        <button
          type="button"
          className="topbar-action"
          onClick={() => setShowAuthModal(true)}
        >
          <CIcon icon={cilUser} className="topbar-icon" />
          Login
        </button>
      </div>
    </header>
  );
};

export default Topbar;
