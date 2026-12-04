// Nicholas Kulju
import { Navigate } from "react-router-dom";

function ProtectedRoute({ user, children }) {
    if (!user) {
        return <Navigate to="/register" replace />;
    }

    return children;
}

export default ProtectedRoute;
