import React, { useState } from 'react';

// AtriBiz AB Logo Vector Component
export function AtriBizLogo({ width = 120, height = 62 }) {
  return (
    <svg 
      width={width} 
      height={height} 
      viewBox="0 0 170 85" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className="atri-logo-svg"
      style={{ display: 'block', margin: '0 auto' }}
    >
      {/* Top Blue Orbital Ellipse Arc */}
      <path 
        d="M 18 42 C 16 18, 52 8, 96 8 C 132 8, 156 18, 158 32" 
        stroke="#0284c7" 
        strokeWidth="3.6" 
        strokeLinecap="round" 
        fill="none" 
      />
      {/* Bottom Red Orbital Ellipse Arc */}
      <path 
        d="M 154 44 C 154 66, 118 76, 76 76 C 36 76, 16 66, 14 52" 
        stroke="#dc2626" 
        strokeWidth="3.6" 
        strokeLinecap="round" 
        fill="none" 
      />
      {/* Red Letter 'A' */}
      <text 
        x="42" 
        y="58" 
        fontFamily="'Arial Black', Impact, sans-serif" 
        fontSize="48" 
        fontWeight="900" 
        fontStyle="italic"
        fill="#dc2626"
        letterSpacing="-2"
      >
        A
      </text>
      {/* Blue Letter 'B' */}
      <text 
        x="80" 
        y="58" 
        fontFamily="'Arial Black', Impact, sans-serif" 
        fontSize="48" 
        fontWeight="900" 
        fontStyle="italic"
        fill="#0284c7"
      >
        B
      </text>
      {/* Sharp Black Checkmark Sweeping Through */}
      <path 
        d="M 32 46 L 55 64 L 126 18" 
        stroke="#0f172a" 
        strokeWidth="6.5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        fill="none" 
      />
    </svg>
  );
}

const ROLES = [
  { id: 'admin', label: 'Admin', icon: '🛡️', user: 'admin', pass: 'atri', color: '#0284c7', desc: 'System Administrator' },
  { id: 'doctor', label: 'Doctor', icon: '🩺', user: 'dr.madam', pass: 'admin', color: '#059669', desc: 'Consultant Physician' },
  { id: 'reception', label: 'OPD Desk', icon: '📋', user: 'reception', pass: 'admin', color: '#7c3aed', desc: 'OP Registration Desk' },
  { id: 'pharmacy', label: 'Pharmacy', icon: '💊', user: 'pharmacy', pass: 'admin', color: '#ea580c', desc: 'Central Pharmacy' }
];

export function LoginPage({ onLogin }) {
  const [selectedRole, setSelectedRole] = useState('admin');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('atri');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotMsg, setShowForgotMsg] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const selectRole = (role) => {
    if (!role) return;
    setSelectedRole(role.id);
    setUsername(role.user);
    setPassword(role.pass || 'atri');
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
          role: selectedRole
        })
      });

      const data = await res.json().catch(() => ({}));
      setLoading(false);

      if (!res.ok || !data.success || !data.user) {
        setErrorMsg(data.message || 'Authentication failed. User not found in database.');
        return;
      }

      const dbUser = data.user;
      const activeRoleObj = ROLES.find(r => r.id === dbUser.role) || ROLES.find(r => r.id === selectedRole) || ROLES[0];

      onLogin({
        id: dbUser.id || `HIMS-${activeRoleObj.id.toUpperCase()}-01`,
        username: dbUser.username || username.trim(),
        role: dbUser.role || activeRoleObj.id,
        roleName: dbUser.roleName || activeRoleObj.desc,
        badgeColor: activeRoleObj.color,
        icon: activeRoleObj.icon,
        name: dbUser.name || username.trim() || 'Administrator',
        qualification: dbUser.roleName || activeRoleObj.desc,
        department: dbUser.department || 'INDUS HEALTH CITY HIMS',
        initialTab: 'overview',
        email: dbUser.email || `${activeRoleObj.id}@healthcity.com`,
        authSource: data.source || 'database'
      });
    } catch (err) {
      setLoading(false);
      setErrorMsg('Unable to reach authentication server. Please ensure the backend is running.');
    }
  };

  return (
    <div className="atri-login-screen">
      {/* Background Animated Ambient Glowing Orbs */}
      <div className="login-ambient-orb orb-1" />
      <div className="login-ambient-orb orb-2" />

      {/* Left Scenery: Indus Hospital Building (Click opens https://www.indushospital.com/ in new tab) */}
      <div className="atri-scenery-hospital">
        <a 
          href="https://www.indushospital.com/" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="scenery-card-frame hospital-frame"
          title="Visit Indus Hospital Official Website (https://www.indushospital.com/)"
          style={{ textDecoration: 'none', cursor: 'pointer', display: 'flex' }}
        >
          <img 
            src="./hospital_building.png?v=20261014indus" 
            alt="Indus Hospital Building" 
            className="atri-scenery-hospital-img" 
            onError={(e) => { e.currentTarget.src = './hospital_building.jpg'; }}
          />
        </a>
      </div>

      {/* Right Scenery: Madam Doctor Photo (Click opens https://www.indushospital.com/ in new tab) */}
      <div className="atri-scenery-doctor">
        <a 
          href="https://www.indushospital.com/" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="scenery-card-frame doctor-frame"
          title="Visit Indus Hospital Official Website (https://www.indushospital.com/)"
          style={{ textDecoration: 'none', cursor: 'pointer', display: 'flex' }}
        >
          <img 
            src="./doctor_profile.png?v=20261014madam" 
            alt="Doctor Madam" 
            className="atri-scenery-doctor-img" 
            onError={(e) => { e.currentTarget.src = './doctor_profile.jpg'; }}
          />
        </a>
      </div>

      {/* Main Centered Login Pod Widget */}
      <div className="atri-login-container">
        {/* Top Header Plate with Logo */}
        <div className="atri-card-top-cap">
          <AtriBizLogo width={120} height={58} />
        </div>

        {/* Circular / Rounded Dark Slate Pod */}
        <div className="atri-card-dark-pod">
          {/* Interactive Role Switcher Chips */}
          <div className="login-role-selector">
            <span className="login-role-hint">QUICK ROLE SELECT:</span>
            <div className="login-role-chips">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`login-role-chip ${selectedRole === r.id ? 'active' : ''}`}
                  onClick={() => selectRole(r)}
                  title={`Switch to ${r.label}`}
                >
                  <span className="role-chip-icon">{r.icon}</span>
                  <span className="role-chip-label">{r.label}</span>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="atri-form" autoComplete="off">
            <div className="atri-input-box">
              <span className="input-prefix-icon">👤</span>
              <input
                type="text"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setErrorMsg(''); }}
                placeholder="Username or Email"
                className="atri-field"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
                required
              />
            </div>

            <div className="atri-input-box password-box">
              <span className="input-prefix-icon">🔒</span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrorMsg(''); }}
                placeholder="Password"
                className="atri-field"
                autoComplete="off"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '🙈'}
              </button>
            </div>

            <div className="atri-forgot-row">
              <button
                type="button"
                className="atri-forgot-link"
                onClick={() => setShowForgotMsg(!showForgotMsg)}
              >
                Forgot Password ?
              </button>
            </div>

            {showForgotMsg && (
              <div className="atri-forgot-popover">
                <span>Contact IT Support: <strong>+91 7995881582</strong> or <strong>info@atribiz.com</strong></span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#b91c1c',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  fontSize: '0.84rem',
                  fontWeight: 500,
                  marginBottom: '10px',
                  textAlign: 'left'
                }}
              >
                ⚠️ {errorMsg}
              </div>
            )}

            <div className="atri-btn-row">
              <button 
                type="submit" 
                className="atri-login-btn effect-btn"
                disabled={loading}
              >
                {loading ? (
                  <span className="btn-loading-wrap">
                    <span className="btn-spinner" />
                    <span>AUTHENTICATING...</span>
                  </span>
                ) : (
                  <span>LOGIN TO HIMS</span>
                )}
              </button>
            </div>

            {/* Live Security Badge */}
            <div className="login-security-badge">
              <span className="security-pulse-dot" />
              <span>256-Bit SSL Encrypted • Spring Boot &amp; MySQL Connected</span>
            </div>
          </form>
        </div>
      </div>

      {/* Bottom Footer Bar */}
      <footer className="atri-footer-bar">
        <span>Developed and Supported by : </span>
        <a href="mailto:info@atribiz.com" className="atri-footer-highlight">AtriBiz Solutions LLP</a>
        <span>, info@atribiz.com, Phone: +91 7995881582.</span>
      </footer>
    </div>
  );
}
