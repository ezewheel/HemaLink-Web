import { useEffect } from "react";

const APP_NAME = "HemaLink";

// El título de la pestaña según la pantalla: "Entities · HemaLink". Así se distinguen varias pestañas
// abiertas y las entradas del historial.
const usePageTitle = (title) => {
  useEffect(() => {
    document.title = `${title} · ${APP_NAME}`;
    return () => { document.title = APP_NAME; };
  }, [title]);
};

export default usePageTitle;
