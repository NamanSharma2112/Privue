import { useEffect, useState } from 'react';

const FIELDS = [['name', 'Your name', 'text', 'name'], ['email', 'Work email', 'email', 'email'], ['company', 'Company', 'text', 'organization'], ['day', 'Preferred day', 'date', 'off']];

/* Not connected to anything yet. Send `form` to your backend in submit(). */
export default function Booking({ ref }) {
  const [form, setForm] = useState({});
  const [sent, setSent] = useState(false);
  useEffect(() => { window.claude?.hot?.ready?.(d => d?.form && setForm(d.form)); }, []);
  useEffect(() => { window.claude?.hot?.snapshot?.(() => ({ form })); }, [form]);
  const submit = e => { e.preventDefault(); setSent(true); };
  return (
    <dialog ref={ref} aria-labelledby="book-title">
      <form onSubmit={submit}>
        <h2 id="book-title">Book a call</h2>
        <p role="status" className={sent ? 'risk' : 'soft'}>{sent ? 'Preview only: this form is not connected yet, so nothing was sent.' : 'Tell us where to reach you and which day suits you.'}</p>
        {FIELDS.map(([id, label, type, auto]) => <label key={id} htmlFor={`f-${id}`}>{label}
          <input id={`f-${id}`} type={type} autoComplete={auto} required={id !== 'day'} value={form[id] || ''} onChange={e => setForm({ ...form, [id]: e.target.value })} /></label>)}
        <div className="row"><button className="btn">Request call</button><button className="btn quiet" type="button" onClick={() => ref.current.close()}>Close</button></div>
      </form>
    </dialog>
  );
}
