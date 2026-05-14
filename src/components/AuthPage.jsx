import { useState } from 'react';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff, HiOutlineUser } from 'react-icons/hi';
import { loginUser, registerUser } from '../firebase';

function AuthPage({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [shake, setShake] = useState(false);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim() || (!isLogin && !name.trim())) {
      setError('Please fill in all fields');
      triggerShake();
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError('Passwords do not match');
      triggerShake();
      return;
    }

    if (!isLogin && password.length < 6) {
      setError('Password must be at least 6 characters');
      triggerShake();
      return;
    }

    setLoading(true);

    const result = isLogin
      ? await loginUser(email.trim(), password, rememberMe)
      : await registerUser(email.trim(), password, rememberMe, name.trim());

    setLoading(false);

    if (result.error) {
      setError(result.error);
      triggerShake();
    } else if (result.user) {
      onAuthSuccess(result.user);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    setName('');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="auth-page">
      {/* Animated background orbs */}
      <div className="auth-bg-orb auth-bg-orb-1"></div>
      <div className="auth-bg-orb auth-bg-orb-2"></div>
      <div className="auth-bg-orb auth-bg-orb-3"></div>

      <div className={`auth-card ${shake ? 'auth-shake' : ''}`}>
        {/* Logo section */}
        <div className="auth-logo-section">
          <div className="auth-logo-icon">
            <img src="./logo.png" alt="UB Note" className="auth-logo-img" />
          </div>
          <h1 className="auth-logo-text">UB Note</h1>
          <p className="auth-subtitle">
            {isLogin ? 'Welcome back! Sign in to your notes' : 'Create an account to get started'}
          </p>
        </div>

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Name Input (Sign Up only) */}
          {!isLogin && (
            <div className="auth-input-group auth-input-enter">
              <div className="auth-input-icon">
                <HiOutlineUser />
              </div>
              <input
                id="auth-name"
                type="text"
                className="auth-input"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                disabled={loading}
              />
            </div>
          )}

          {/* Email Input */}
          <div className="auth-input-group">
            <div className="auth-input-icon">
              <HiOutlineMail />
            </div>
            <input
              id="auth-email"
              type="email"
              className="auth-input"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              disabled={loading}
            />
          </div>

          {/* Password Input */}
          <div className="auth-input-group">
            <div className="auth-input-icon">
              <HiOutlineLockClosed />
            </div>
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              className="auth-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              disabled={loading}
            />
            <button
              type="button"
              className="auth-input-toggle"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
            >
              {showPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}
            </button>
          </div>

          {/* Confirm Password (Sign Up only) */}
          {!isLogin && (
            <div className="auth-input-group auth-input-enter">
              <div className="auth-input-icon">
                <HiOutlineLockClosed />
              </div>
              <input
                id="auth-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                className="auth-input"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                disabled={loading}
              />
              <button
                type="button"
                className="auth-input-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                tabIndex={-1}
              >
                {showConfirmPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}
              </button>
            </div>
          )}

          {/* Remember Me */}
          <div className="auth-options">
            <label className="auth-remember" htmlFor="auth-remember-me">
              <input
                id="auth-remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={loading}
              />
              <span className="auth-remember-check"></span>
              <span className="auth-remember-label">Remember me</span>
            </label>
          </div>

          {/* Error */}
          {error && (
            <div className="auth-error">
              <span className="auth-error-icon">⚠</span>
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            id="auth-submit-btn"
            type="submit"
            className={`auth-submit ${loading ? 'auth-submit-loading' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <div className="auth-spinner"></div>
            ) : (
              isLogin ? 'Sign In' : 'Create Account'
            )}
          </button>
        </form>

        {/* Toggle mode */}
        <div className="auth-toggle">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}
          <button
            id="auth-toggle-btn"
            type="button"
            className="auth-toggle-btn"
            onClick={toggleMode}
            disabled={loading}
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
