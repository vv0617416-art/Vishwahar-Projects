import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { store } from '../lib/utils';
import { useAuth } from './AuthContext';

const WorkspaceContext = createContext(null);
export const useWorkspace = () => useContext(WorkspaceContext);

export function WorkspaceProvider({ children }) {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [currentId, setCurrentId] = useState(store.get('docmind_ws', null));
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { data } = await api.get('/workspaces');
    setWorkspaces(data);
    setCurrentId((id) => (data.some((w) => w.id === id) ? id : data[0]?.id ?? null));
    return data;
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const select = (id) => {
    setCurrentId(id);
    store.set('docmind_ws', id);
  };

  const current = workspaces.find((w) => w.id === currentId) || null;
  // Mirrors the backend rule: only the workspace owner or a system admin can manage.
  const canManage = !!current && !!user && (user.role === 'admin' || current.owner_id === user.id);

  return (
    <WorkspaceContext.Provider value={{ workspaces, current, currentId, select, refresh, loading, canManage }}>
      {children}
    </WorkspaceContext.Provider>
  );
}
