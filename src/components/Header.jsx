import { useState, useEffect } from 'react';
import { HiOutlineSun, HiOutlineMoon, HiOutlineLogout } from 'react-icons/hi';

function Header({ theme, onToggleTheme, userName, userEmail, onLogout, isOnline, syncStatus }) {
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();
      if (hour < 12) {
        setGreeting('Good Morning');
      } else if (hour < 17) {
        setGreeting('Good Afternoon');
      } else {
        setGreeting('Good Evening');
      }
    };

    updateGreeting();
    const interval = setInterval(updateGreeting, 60000);
    return () => clearInterval(interval);
  }, []);

  // Prefer display name from profile, fall back to email
  const displayName = userName || (userEmail ? userEmail.split('@')[0] : 'User');

  const statusColor = !isOnline
    ? '#ff453a'
    : syncStatus === 'syncing'
    ? '#e8a838'
    : '#30d158';

  const statusText = !isOnline
    ? 'Offline Mode'
    : syncStatus === 'syncing'
    ? 'Syncing…'
    : null;

  return (
    <header className="header">
      <div className="header-left">
        <div className="header-logo">
          <img src="./logo.png" alt="UB Note" className="header-logo-img" />
        </div>
        <div className="header-greeting">
          <span>{greeting}</span>, {displayName}
        </div>
        {statusText && (
          <div className="header-sync-badge">
            <span className="header-sync-dot" style={{ background: statusColor }} />
            <span className="header-sync-text">{statusText}</span>
          </div>
        )}
      </div>
      <div className="header-right">
        <button className="theme-toggle" onClick={onToggleTheme} title="Toggle theme">
          {theme === 'dark' ? <HiOutlineSun /> : <HiOutlineMoon />}
        </button>
        <button className="logout-btn" onClick={onLogout} title="Sign out">
          <HiOutlineLogout />
        </button>
      </div>
    </header>
  );
}

export default Header;
