import { useEffect, useState } from "react";
import api from "../services/api";
import { Spinner } from "./ui";

export default function SecureImage({ src, alt, className = "" }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let objectUrl;
    let cancelled = false;

    setUrl(null);
    setFailed(false);

    api
      .get(src, { responseType: "blob" })
      .then((res) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(res.data);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-paper text-[10px] text-text-soft font-mono ${className}`}
      >
        n/a
      </div>
    );
  }

  if (!url) {
    return (
      <div className={`flex items-center justify-center bg-paper ${className}`}>
        <Spinner />
      </div>
    );
  }

  return <img src={url} alt={alt} className={className} />;
}

export async function downloadSecureFile(src, filename) {
  const res = await api.get(src, { responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
