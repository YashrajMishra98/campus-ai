export default function TermCard({ label, children }) {
  return (
    <div className="term-card">
      <div className="term-card-header">
        <span className="term-dots">
          <span></span>
          <span></span>
          <span></span>
        </span>
        {label}
      </div>
      <div className="term-card-body">{children}</div>
    </div>
  );
}
