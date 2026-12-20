const COLORS = ['#2f6fde', '#d6402e', '#2e8f5b', '#e0a21a', '#7a4fc9'];

// Round badge with the friend's first letter. Colour depends on their id.
export default function Avatar({ id, name }) {
  return (
    <span className="avatar" style={{ background: COLORS[id % COLORS.length] }} aria-hidden="true">
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
