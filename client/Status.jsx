export default function Status({ title, text, action, onAction }) {
  return (
    <div className="status" role="status">
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {action && <button className="primary" onClick={onAction}>{action}</button>}
    </div>
  );
}
