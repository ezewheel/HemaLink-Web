import { useCallback, useEffect, useState } from "react";

// Pide datos a la API y los vuelve a pedir cuando cambia `load` o al llamar a `reload`.
// `loading` es la primera carga, o un reintento después de un error: se muestra el aviso de carga.
// Al recargar con datos en pantalla (otro filtro, después de aprobar o guardar), esos datos siguen
// visibles, con `refreshing` en true, hasta que llegan los nuevos.
// `load` tiene que venir de useCallback, con sus dependencias (por ejemplo, el filtro).
const useApiData = (load) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // Si llega una respuesta vieja (por ejemplo, de un filtro anterior), se descarta.
    let cancelled = false;
    setPending(true);
    load()
      .then((result) => { if (!cancelled) { setData(result); setError(null); } })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setPending(false); });
    return () => { cancelled = true; };
  }, [load, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  const loading = pending && (data === null || error !== null);

  return { data, error, loading, refreshing: pending && !loading, reload };
};

export default useApiData;
