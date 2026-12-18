import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API, { clearSession } from "../api";

export default function Settings() {
  const navigate = useNavigate();
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (newPassword !== confirm) { setError("New passwords do not match."); return; }
    setBusy(true);
    try {
      await API.put("/admin/settings/password", { currentPassword, newPassword });
      clearSession();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Could not change password.");
    } finally { setBusy(false); }
  }

  return (
    <div className="content-area">
      <div className="page-toolbar"><div><h1>Settings</h1><p>Manage your administrator account.</p></div></div>
      <div className="form-card">
        <div className="form-card-heading"><h3>Account</h3></div>
        <p>Email: {localStorage.getItem("email")}</p><p>Role: Administrator</p>
      </div>
      <div className="form-card">
        <div className="form-card-heading"><h3>Change password</h3></div>
        <p>You will be signed out of this browser after updating your password.</p>
        <form className="student-form" onSubmit={submit}>
          <input aria-label="Current password" autoComplete="current-password" type="password" placeholder="Current password" value={currentPassword} onChange={e => setCurrent(e.target.value)} required />
          <input aria-label="New password" autoComplete="new-password" type="password" placeholder="New password (8+ characters)" value={newPassword} onChange={e => setNew(e.target.value)} minLength={8} maxLength={72} required />
          <input aria-label="Confirm password" autoComplete="new-password" type="password" placeholder="Confirm new password" value={confirm} onChange={e => setConfirm(e.target.value)} required />
          {error && <p className="login-error" role="alert">{error}</p>}
          <div className="form-actions"><button className="primary-button" disabled={busy}>{busy ? "Saving..." : "Update password"}</button></div>
        </form>
      </div>
      <div className="form-card">
        <div className="form-card-heading"><h3>Session</h3></div>
        <button className="secondary-button" onClick={() => { clearSession(); navigate("/login", { replace: true }); }}>Sign out</button>
      </div>
    </div>
  );
}
