import { useNavigate } from 'react-router-dom';

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="user-screen user-welcome-screen">
      <div className="welcome-content">
        <h1 className="welcome-design-title">WELCOME</h1>

        <button
          className="user-primary-button"
          onClick={() => navigate('/select')}
        >
          Start
        </button>
      </div>
    </div>
  );
}