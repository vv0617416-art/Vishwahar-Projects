export default function Spinner({ size = 22 }) {
  return (
    <div
      className="animate-spin rounded-full border-2 border-line border-t-ink"
      style={{ width: size, height: size }}
    />
  );
}
