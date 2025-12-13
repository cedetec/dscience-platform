import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {

    const user = localStorage.getItem("user");

    if (!user) {
        return <Navigate to="/login" replace />;
    }
    if (String(JSON.parse(user).rol_id) !== "1") {
        return <Navigate to="/unauthorized" replace />;
    }

    return children;
}