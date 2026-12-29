import { useSyncExternalStore } from "react";
import { Navigate } from "react-router-dom";
import { hasDscienceSession, subscribeDscienceSession } from "../services/dscienceAuthBridge";

export default function ProtectedRoute({ children }) {
  const authenticated = useSyncExternalStore(subscribeDscienceSession, hasDscienceSession);
  return authenticated ? children : <Navigate to="/login" replace />;
}
