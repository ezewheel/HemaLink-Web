# HemaLink

HemaLink es una plataforma web que busca facilitar la conexión entre donantes de sangre y hospitales.

**▶ Probala online: [mango-dune-0f7b85e0f.3.azurestaticapps.net](https://mango-dune-0f7b85e0f.3.azurestaticapps.net)**

La primera carga puede tardar cerca de un minuto: el servidor gratuito se apaga cuando nadie lo usa.

## Qué se puede hacer

| Rol | Funciones |
| --- | --- |
| Donante (sin cuenta) | Ver y buscar campañas abiertas, reservar un turno y cancelarlo desde el link que llega por email. Si la campaña cambia de fecha o de lugar, le llega un email con los datos nuevos |
| Solicitante (hospital o entidad) | Crear, editar y cancelar sus propias campañas, filtrarlas por estado y ver quiénes se anotaron |
| Moderador | Aprobar o rechazar entidades (una rechazada se puede aprobar después), ver todas las campañas en cualquier estado, crear y editar campañas de cualquier entidad y ver sus donantes |
| Administrador | Lo mismo que un moderador y, además, cancelar campañas, borrar cuentas y registrar o promover moderadores |

### Cuentas de prueba

Todas usan la contraseña `Demo1234!`. En la pantalla de login, un clic en cada una completa el formulario.

| Email | Rol |
| --- | --- |
| `admin@example.com` | Administrador |
| `mod@example.com` | Moderador |
| `heca@example.com` | Solicitante aprobado |
| `centenario@example.com` | Solicitante pendiente de aprobación (no puede iniciar sesión hasta que lo aprueben) |

Los datos son ficticios y se regeneran cada 24 horas, así que se puede probar todo sin miedo a romper algo. Estas cuatro cuentas no se pueden borrar.

## Repositorios

- **[HemaLink-API](https://github.com/ezewheel/HemaLink-API):** backend desarrollado con ASP.NET Core 10, C# y PostgreSQL.
- **[HemaLink-Web](https://github.com/ezewheel/HemaLink-Web):** frontend desarrollado con React 19 y Vite.

## Requisitos

- Node.js 20.19 o 22.12 en adelante, con npm
- [HemaLink-API](https://github.com/ezewheel/HemaLink-API#readme) corriendo en local. Su README explica cómo levantarla, con la base de datos y los datos demo.

## Instalación y ejecución

Instalar las dependencias:

```bash
npm install
```

Crear un archivo `.env.local` en la raíz del proyecto con la URL de la API, sin `/` al final:

```env
VITE_API_URL=http://localhost:5165
```

Iniciar el servidor de desarrollo:

```bash
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`. La API en modo Development ya acepta pedidos desde esa dirección; para usar otro puerto, hay que agregarlo en la API a `Cors:AllowedOrigins`.

Otros comandos:

- `npm run build`: genera la versión de producción en `dist/`.
- `npm run preview`: permite probar localmente el build.
- `npm run lint`: ejecuta ESLint.

## Despliegue

Un push a `main` despliega la web en Azure Static Web Apps con GitHub Actions (`.github/workflows/azure-static-web-apps-mango-dune-0f7b85e0f.yml`). Antes corre `npm run lint`: si falla, no se despliega. La URL de la API (`VITE_API_URL`) se configura en ese mismo workflow.

Los encabezados de seguridad (entre ellos la `Content-Security-Policy`) están en `public/staticwebapp.config.json`. La política solo permite pedidos a la API de producción: si cambia su URL, hay que actualizarla también en `connect-src`, o la web no va a poder conectarse. La dirección del sitio también aparece en `index.html`, en las etiquetas de la vista previa del link (`og:url` y `og:image`).

## Tecnologías

- React 19 y Vite
- React Router
- Context API
- CoreUI y Bootstrap
- ESLint
- GitHub Actions y Azure Static Web Apps
