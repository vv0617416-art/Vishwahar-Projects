import { useCallback, useEffect, useState } from "react";
import api, { apiErrorMessage } from "../services/api";

// Wraps list/create/update/remove for a REST resource, so every page
// doesn't have to hand-roll the same loading/error/refresh plumbing.
export default function useResource(endpoint) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(endpoint);
      setData(res.data);
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't load this data"));
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function create(payload) {
    const res = await api.post(endpoint, payload);
    await refresh();
    return res.data;
  }

  async function update(id, payload) {
    const res = await api.put(`${endpoint}/${id}`, payload);
    await refresh();
    return res.data;
  }

  async function remove(id) {
    await api.delete(`${endpoint}/${id}`);
    await refresh();
  }

  return { data, loading, error, refresh, create, update, remove, setError };
}
