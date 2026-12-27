/* A dark button with a light that travels around its edge.
   The light rides an offset-path, so it keeps the same speed on every side. */
export default function BeamButton({ children, onClick }) {
  return (
    <button type="button" className="beam-btn" onClick={onClick}>
      <span className="beam" aria-hidden="true" />
      <span className="beam-label">{children}</span>
    </button>
  );
}
