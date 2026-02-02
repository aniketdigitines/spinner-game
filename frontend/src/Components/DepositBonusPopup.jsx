import "./Popups.css";

export default function DepositPopup({ onClose }) {
  return (
    <div className="popup-backdrop">
      <div className="popup-container">
        {/* Close Button */}
        <button className="popup-close" onClick={onClose}>×</button>

        <h3 className="popup-title">Extra first deposit bonus</h3>
        <p className="popup-subtitle">
          Each account can only receive rewards once
        </p>

        <div className="deposit-card">
          <div className="row">
            <strong>First deposit 100000</strong>
            <span className="bonus">+ ₹800.00</span>
          </div>
          <p>Deposit 100000 for the first time and you will receive 800 bonus</p>

          <div className="action-row">
            <span className="progress">0/100000</span>
            <button className="deposit-btn">Deposit</button>
          </div>
        </div>

        {/* Repeat cards as needed */}

        <div className="popup-footer">
          <label>
            <input type="checkbox" />
            No more reminders today
          </label>

          <button className="activity-btn">Activity</button>
        </div>
      </div>
    </div>
  );
}
