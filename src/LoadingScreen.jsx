
import './LoadingScreen.css';

const LoadingScreen = () => {
  return (
    <div className="loading-container">
      <div className="logo-wrapper">
        <img src="/logirate-logo.png" alt="LogiRate Logo" className="logo" />
        <p className="subtitle">Loading...</p>
      </div>
      <div className="spinner" />
    </div>
  );
};

export default LoadingScreen;