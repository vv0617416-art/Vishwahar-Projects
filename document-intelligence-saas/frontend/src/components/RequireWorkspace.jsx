import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { EmptyState, LoadingBlock } from './ui';
import { useWorkspace } from '../context/WorkspaceContext';

/** Renders children only once a workspace is selected; otherwise guides the user to create one. */
export default function RequireWorkspace({ children }) {
  const { currentId, loading } = useWorkspace();
  if (loading) return <LoadingBlock />;
  if (!currentId) {
    return (
      <EmptyState
        icon={Building2} title="Create your first workspace"
        description="Workspaces hold your documents, collections and members."
        action={<Link to="/workspaces" className="btn btn-primary">Go to Workspaces</Link>}
      />
    );
  }
  return children;
}
