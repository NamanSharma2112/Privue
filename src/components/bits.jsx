const HUES = ['#3a2bd9', '#0f8b8d', '#a16207', '#7c3aed', '#0369a1', '#4338ca', '#be185d', '#52525b'];
export const Avatar = ({ b }) => <i className="avatar" style={{ background: HUES[(b.name.charCodeAt(0) + b.name.length) % HUES.length] }} aria-hidden="true">{b.name[0]}</i>;
export const Chip = ({ k = '', children }) => <span className={`chip ${k}`}>{children}</span>;
