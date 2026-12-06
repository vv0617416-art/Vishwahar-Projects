import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-paper text-center px-6">
      <div className="scoreboard-num text-8xl text-ink">404</div>
      <p className="font-display text-2xl text-ink mt-2">Page not found</p>
      <p className="text-sm text-ink2 mt-1 mb-6">
        This session doesn't exist on the board.
      </p>
      <Link to="/" className="btn btn-primary">
        Back to console
      </Link>
    </div>
  );
}
