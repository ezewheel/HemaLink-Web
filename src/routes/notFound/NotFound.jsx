import { Link } from "react-router-dom";
import logo from "../../assets/hemalink_isotype.svg";
import usePageTitle from "../../hooks/usePageTitle";

const NotFound = () => {
  usePageTitle("Page not found");
  return (
    <main className="d-flex p-3 overflow-auto" style={{ height: "100dvh" }}>
      <div className="m-auto text-center">
        <img src={logo} alt="HemaLink" className="mb-3" style={{ width: 64, height: 64 }} />
        <h1 className="fs-3">Page not found</h1>
        <p className="text-body-secondary">The page you are looking for doesn&apos;t exist or was moved.</p>
        <Link to="/" className="btn btn-danger ms-0">Back to campaigns</Link>
      </div>
    </main>
  );
};

export default NotFound;
