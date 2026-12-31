# Carta QR

Carta QR es una carta gastronómica digital en español para bares y restaurantes. Incluye menú público y un panel de edición en `/admin_auth`.

## Servicios del proyecto

- **GitHub:** [LemosFran/CARTA-QR-DEMO](https://github.com/LemosFran/CARTA-QR-DEMO)
- **Supabase:** proyecto `CARTA-QR-DEMO`, región São Paulo (`sa-east-1`), referencia `qsiitjcqgqfvhobiopas`
- **Hosting recomendado:** Vercel, conectado al repositorio de GitHub

La base de datos, las políticas RLS y el bucket `bar-media` ya están creados. El panel no requiere cuenta ni contraseña.

## Primera publicación en Vercel

1. Iniciá sesión en [Vercel](https://vercel.com/) y elegí **Add New → Project**.
2. Importá `LemosFran/CARTA-QR-DEMO` desde GitHub. Si Vercel todavía no tiene permiso para verlo, autorizá el acceso a ese repositorio.
3. Dejá **Framework Preset: Next.js**, **Root Directory: `./`** y la rama de producción `main`. Vercel detecta los comandos de Next.js automáticamente.
4. En **Environment Variables**, cargá estas variables en **Production**, **Preview** y **Development**:

   | Nombre | Valor |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://qsiitjcqgqfvhobiopas.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | La publishable key `sb_publishable_…` del proyecto Supabase |
   | `NEXT_PUBLIC_SITE_URL` | La URL pública de Vercel, por ejemplo `https://carta-qr-demo.vercel.app` |
   | `SUPABASE_SECRET_KEY` | La secret key `sb_secret_…` del proyecto, solo en el servidor |

   La publishable key se usa desde el navegador. La secret key la usan únicamente las acciones del servidor del panel. Si Vercel ya tiene `SUPABASE_SERVICE_ROLE_KEY` desde la integración, también sirve.

5. Elegí **Deploy**. Cuando Vercel muestre la URL asignada, confirmá que `NEXT_PUBLIC_SITE_URL` coincida exactamente con esa URL, sin `/` al final. Si cambiaste una variable después del primer deploy, volvé a desplegar porque las variables `NEXT_PUBLIC_…` quedan incorporadas durante la compilación.
6. Abrí `https://TU-DOMINIO-VERCEL/admin_auth` y configurá el nombre del local. La carta pública queda en la URL principal del sitio.

No hace falta configurar una conexión Postgres ni Supabase Auth en Vercel. Nunca pongas la secret key en el navegador ni en el repositorio.

La integración de Supabase en Vercel puede generar `SUPABASE_PUBLISHABLE_KEY` o la variable legacy `SUPABASE_ANON_KEY`. `next.config.ts` las convierte en la variable pública que usa esta app, sin exponer ninguna secret key.

Si la integración conectó un proyecto Supabase nuevo y vacío, abrí ese mismo proyecto desde **Open in Supabase → SQL Editor**, pegá el contenido completo de `supabase/bootstrap-fresh-project.sql` o del archivo `supabase/bootstrap-fresh-project.md` y ejecutalo una sola vez. Esto crea el esquema, políticas RLS, bucket privado y trigger de perfiles. No lo ejecutes en el proyecto que ya tiene las migraciones aplicadas ni en una base con datos que quieras conservar.

El bootstrap desde SQL Editor no registra el historial de las migraciones en Supabase. Antes de usar `db push` en ese proyecto, seguí **Registrar el bootstrap manual** en la sección de cambios de base de datos.

## Trabajo diario

### Editar la carta

Entrá en `https://TU-DOMINIO-VERCEL/admin_auth`. Desde el panel podés crear categorías y productos, actualizar precios y disponibilidad, cargar fotos y editar la identidad del local. La carta pública vive en `https://TU-DOMINIO-VERCEL/`; esa dirección no cambia al editar el nombre del local.

El panel no tiene autenticación. La ruta es difícil de encontrar, pero cualquiera que la conozca puede editar la carta. Compartí la dirección solo con el equipo. Si necesitás impedir cambios de terceros, hay que volver a agregar una contraseña o autenticación.

### Cambiar el código

1. Cloná el repo y entrá en la carpeta:

   ```bash
   git clone https://github.com/LemosFran/CARTA-QR-DEMO.git
   cd CARTA-QR-DEMO
   ```

2. Instalá dependencias y prepará el entorno local:

   ```bash
   npm ci
   cp .env.example .env.local
   ```

3. En `.env.local`, completá los mismos valores de Supabase y usá `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.
4. Trabajá y verificá los cambios:

   ```bash
   npm run dev
   npm run lint
   npm run typecheck
   npm run build
   ```

5. Hacé commit y push a `main`. Vercel despliega automáticamente los cambios de `main`; las otras ramas generan deploys Preview si esa integración sigue habilitada.

`.env.local` es solo para tu computadora y está ignorado por Git. Para traer variables desde un proyecto Vercel ya conectado, también podés usar `vercel link` y `vercel env pull .env.local` con la CLI de Vercel.

## Cambios de base de datos

Las migraciones SQL versionadas viven en `supabase/migrations/`. Para modificar el esquema, instalá la [Supabase CLI](https://supabase.com/docs/guides/cli), creá una migración, revisala y aplicala al proyecto:

```bash
npx supabase login
npx supabase link --project-ref qsiitjcqgqfvhobiopas
npx supabase migration new nombre_del_cambio
# Editá el nuevo archivo SQL en supabase/migrations/
npx supabase db push
```

Después, subí la migración al repo. No cambies el esquema a mano en producción sin guardar también su migración. Toda tabla expuesta debe tener RLS y políticas revisadas.

### Registrar el bootstrap manual

Si instalaste `bootstrap-fresh-project.sql` desde SQL Editor, conectá la CLI a ese proyecto y marcá como aplicadas las migraciones que ya están en la base. Esto actualiza el historial; no vuelve a ejecutar el SQL:

```bash
npx supabase login
npx supabase link --project-ref TU-REFERENCIA-DE-PROYECTO
npx supabase migration repair --status applied 20261230132934 --remote
npx supabase migration repair --status applied 20261230133903 --remote
npx supabase migration repair --status applied 20261230134118 --remote
npx supabase migration repair --status applied 20261230134651 --remote
npx supabase migration repair --status applied 20261230135133 --remote
npx supabase migration repair --status applied 20261230135538 --remote
npx supabase migration repair --status applied 20261230140037 --remote
```

## Variables de entorno

`.env.example` muestra los nombres necesarios, sin valores privados. La URL y la publishable key de Supabase son públicas; la secret key solo debe estar disponible en el servidor de Vercel y nunca en el navegador, README o GitHub.

## Rutas útiles

- `/` — presentación del proyecto
- `/` — carta pública fija del establecimiento
- `/admin_auth` — panel de edición sin inicio de sesión
- `/admin_auth/setup` — configurar el nombre del establecimiento una sola vez

Las fotos reales se guardan en el bucket privado `bar-media` y el menú recibe URLs firmadas de duración limitada. La muestra usa imágenes de Unsplash; para producción, cada local debe cargar sus propias fotos. [Licencia de Unsplash](https://unsplash.com/license).
