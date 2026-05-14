import { useState, useEffect } from 'react';
import { HiMinus, HiOutlineStop, HiX } from 'react-icons/hi';
import { VscChromeMaximize, VscChromeRestore } from 'react-icons/vsc';

function TitleBar({ isOnline, syncStatus }) {
  const [isMaximized, setIsMaximized] = useState(false);
  const isElectron = !!window.electronAPI;

  useEffect(() => {
    if (!isElectron) return;

    // Get initial state
    window.electronAPI.isMaximized().then(setIsMaximized);

    // Listen for state changes
    const cleanup = window.electronAPI.onWindowStateChanged((state) => {
      setIsMaximized(state.isMaximized);
    });

    return cleanup;
  }, [isElectron]);

  const handleMinimize = () => window.electronAPI?.minimize();
  const handleMaximize = () => window.electronAPI?.maximize();
  const handleClose = () => window.electronAPI?.close();

  const statusColor = !isOnline
    ? '#ff453a'
    : syncStatus === 'syncing'
    ? '#e8a838'
    : '#30d158';

  const statusLabel = !isOnline
    ? 'Offline'
    : syncStatus === 'syncing'
    ? 'Syncing…'
    : 'Connected';

  return (
    <div className="titlebar">
      <div className="titlebar-drag">
        <div className="titlebar-left">
          <img src="./logo.png" alt="UB Note" className="titlebar-logo" />
          <span className="titlebar-title">UB Note</span>
          <div className="titlebar-status">
            <span
              className="titlebar-status-dot"
              style={{ background: statusColor }}
            />
            <span className="titlebar-status-label">{statusLabel}</span>
          </div>
        </div>
      </div>

      {isElectron && (
        <div className="titlebar-controls">
          <button
            className="titlebar-btn titlebar-btn-minimize"
            onClick={handleMinimize}
            title="Minimize"
          >
            <HiMinus />
          </button>
          <button
            className="titlebar-btn titlebar-btn-maximize"
            onClick={handleMaximize}
            title={isMaximized ? 'Restore' : 'Maximize'}
          >
            {isMaximized ? <VscChromeRestore /> : <VscChromeMaximize />}
          </button>
          <button
            className="titlebar-btn titlebar-btn-close"
            onClick={handleClose}
            title="Close"
          >
            <HiX />
          </button>
        </div>
      )}
    </div>
  );
}

export default TitleBar;
