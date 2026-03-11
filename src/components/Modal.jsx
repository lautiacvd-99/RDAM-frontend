export function Modal({ open, title, children, onClose, actions }) {
  if (!open) return null;
  return (
    <div className="modal-overlay active" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{title}</h2>
        {children}
        {actions ? <div className="modal-actions">{actions}</div> : null}
      </div>
    </div>
  );
}
