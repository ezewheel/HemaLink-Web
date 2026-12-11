import { useCallback, useRef, useState } from "react";

// Corre una acción async de a una por vez: mientras está en curso, `pending` es true
// (para deshabilitar el botón y mostrar un spinner) y los clics repetidos se ignoran.
// El ref corta el doble clic aunque React todavía no haya vuelto a renderizar.
const useAsyncAction = () => {
  const [pending, setPending] = useState(false);
  const running = useRef(false);

  const run = useCallback(async (action) => {
    if (running.current) return undefined;
    running.current = true;
    setPending(true);
    try {
      return await action();
    } finally {
      running.current = false;
      setPending(false);
    }
  }, []);

  return [pending, run];
};

export default useAsyncAction;
