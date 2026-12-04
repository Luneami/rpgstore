// Nicholas Kulju
import { Link } from "react-router-dom";
import "./Navigation.css";

function Navigation({ user, onLogout }) {
    return (
        <nav className="navigation">
            <ul>
                <li><Link to="/">Home</Link></li>

                <li>
                {user ? (
                    <button onClick={onLogout}>
                        Logout
                    </button>
                ) : (
                    <Link to="/register">Login / Sign up</Link>
                )}
                </li>
            </ul>
        </nav>
    );
}

export default Navigation;