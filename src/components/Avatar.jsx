export const initials = (name = '') => name.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('');

// Shows the uploaded photo, or the person's initials.
export default function Avatar({ name, photo, className = '' }) {
  return (
    <span className={`avatar ${className}`}>
      {photo ? <img src={photo} alt="" /> : initials(name)}
    </span>
  );
}
