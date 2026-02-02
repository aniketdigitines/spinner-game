import './ConfirmationPopup.css'; // Popup styling

const ConfirmationPopup = ({ message, onConfirm, onCancel }) => {
  return (
    <>
      <div className="popup-overlay">
        <div className="popup-content">
          <h3>Confirm Action</h3>
          <p>{message}</p>
          <div className="popup-actions">
            <button className="confirm-btn" onClick={onConfirm}>
              Confirm
            </button>
            <button className="cancel-btn" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ConfirmationPopup;
