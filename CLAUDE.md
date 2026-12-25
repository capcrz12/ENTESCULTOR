# ENTESCULTOR

Web del escultor Indalecio Pérez Entrena (sustituye a entescultor.com). La desarrolla una sola persona.
Los textos de la web, los mensajes de commit, los issues y los PR se escriben **en español**.

## Estructura

Monorepo con workspaces de npm (`package.json` raíz):

- `entescultor/`: frontend en **Next.js 16 (App Router)** y React 19.
  - `app/(pagina)/…`: web pública (inicio, autor, series, eventos, críticas, artículos).
  - `app/(gestion)/gestion/(panel)/`: panel interno (web de gestión), con el menú de `components/menuPanel.jsx`.
    `/gestion` es el dashboard (#64: `components/dashboard.jsx`, gráficas en `components/estadisticas/`) y `/gestion/estadisticas/obras/[id]` el detalle de una obra.
    Cada tipo de contenido tiene su lista (`/gestion/obras`, `/series`, `/eventos`, `/articulos`, `/criticas`, `/trayectoria`) y una ficha por elemento (`/gestion/obras/<id>`),
    que es la misma para añadir (`/gestion/obras/nuevo`); `/gestion/autor` es directamente su ficha. Las dos páginas son `[entidad]/page.jsx` y `[entidad]/[id]/page.jsx`,
    y los campos de cada tipo se definen en `lib/entidades.js`: para un campo nuevo basta con añadirlo ahí (y en el backend).
    Las piezas están en `components/panel/`. `ficha.jsx` guarda todo de una vez: sube las fotos nuevas y manda un solo `PUT`. `useSalida.js` avisa al salir con cambios sin guardar.
    Los datos del panel se leen con `cargarEntidad` (`lib/datosPanel.js`), que falla si la API falla. Los avisos salen con `useAviso()` (`avisoPanel.jsx`).
    El diseño (aprobado en una maqueta) es blanco, con títulos en Crimson Text y rojo solo para eliminar y errores; colores en `styles/gestion.module.css`.
  - Portada (#131): una obra y el botón «Ver las obras». En cada visita se sortea una de las elegidas en la sección «Portada» del panel (#134, `/gestion/portada`, `components/panel/obrasPortada.jsx`); el dibujo de fondo es una más y lo que queda si la API falla. Cada obra guarda en `portada` su foto (suya o la portada de su serie) y el recorte, en px de la original (`movil`, el del móvil, solo si es distinto); la web las lee de `GET /api/obras/portada`, en caché con la etiqueta `obras`. Lo que cambie contenidos desde el panel llama después a `refrescarWeb(entidad)` (`lib/refrescarWeb.js`), que borra de la caché la etiqueta de ese tipo (`lib/etiquetas.js`, #51).
  - Series y obras (#42): `/series/<serie>` es un recorrido con una obra por pantalla (solo portada, título y año; si la serie tiene `descripcion` (#125), en el móvil hay antes una pantalla de entrada y en el escritorio el texto va fijo a la izquierda, con `components/descripcion.jsx`) y cada una enlaza a su página, `/series/<serie>/<slug>` (`fotosObra.jsx`, `obra.module.css`), con la ficha, el texto y todas las fotos. Las rutas se montan con `rutaObra` (`lib/obra.js`). El `slug` sale del título al crear la obra y no cambia después (`backend/slug.js`); una obra sin slug usa su id, y las direcciones antiguas redirigen a la actual.
  - Artículos, eventos y críticas (#83): son la misma vista. `lib/entradas.js` los convierte a una forma común y `components/entradas/` pinta la lista (por años, sin scroll propio) y la página de cada uno, `/<sección>/<slug>` (`rutaEntrada`, `lib/entidades.js`), con el mismo `slug` que las obras. «Atrás» vuelve a `/<sección>#<slug>`, y `irALaEntrada.jsx` la busca cuando la lista ya está puesta. Las miniaturas de YouTube van con `next/image`, para que el navegador no hable con YouTube hasta pulsar el vídeo (#119).
  - Eventos próximos (#53): un evento puede llevar `fechaFin` (solo si dura más de un día), `lugar` y `horario`; las dos fechas son textos «DD/MM/AAAA» y el backend las comprueba con `backend/fechasEvento.js`. `eventosProximos` (`lib/entradas.js`) da los que no han terminado, contando el último día: salen en «Próximos» en `/eventos` y el primero, en una línea de la portada. El mapa de su página (`components/entradas/mapaEvento.jsx`) no conecta con Google hasta pulsarlo.
  - Página del autor (#54): biografía, texto sobre su trabajo con las fotos del taller y línea de tiempo (`components/trayectoria.jsx`). La línea junta los hitos (modelo `Hito`, `/api/trayectoria`: lo que no tiene página propia) con los eventos y artículos marcados con `enTrayectoria` (casilla «Mostrar en la trayectoria» de su ficha), que enlazan a su página. Los junta y ordena `juntarTrayectoria` (`lib/trayectoria.js`), la misma para la web y para la lista del panel. En `Autor.images`, la primera foto es el retrato y las demás, del taller; `image` es el campo antiguo y la API lo devuelve con el retrato.
  - `components/`: componentes de la web y del panel (`panel/`, `estadisticas/`). `services/*.js`: llamadas axios al backend. `styles/*.module.css`: CSS Modules.
- `backend/`: API **Express + Mongoose** (MongoDB Atlas). Entrada: `backend/api/index.js`.
  - `controllers/`, `models/`, `middlewares/userExtractor.js` (JWT), `cloudinaryConfig.js`.
- **Sesión del panel (#32):** el backend la pone en una cookie httpOnly `sesion` (`backend/sesion.js`). El navegador llama a la API en el propio dominio de la web (`/api/*`), y el `rewrite` de `next.config.js` la reenvía al backend, así la cookie es de primera parte. En cada ruta protegida, `userExtractor` comprueba que el usuario existe y no ha cambiado de contraseña, y lo deja en `request.usuario` (#109). En los servicios, usa `API_URL` de `services/api.js` (relativa en el navegador, absoluta en el servidor) y no añadas cabeceras `Authorization`. `proxy.js` (el antiguo `middleware.js`, #85) protege todo `/gestion` y cada página nueva del panel debe empezar con `await exigirSesion()` (`lib/sesionServidor.js`); el login está en `/gestion/login`.
- **Analítica de visitas (#63):** `components/seguimientoVisitas.jsx` (en el layout público) y `lib/estadisticas.js` mandan cada vista y algunos eventos con `sendBeacon` a `/api/stats/hit` y `/api/stats/evento`. `controllers/stats.js` los suma por día y página (`StatsDia`), sin IP ni cookies, y sin contar bots ni visitas con sesión del panel. La lectura (`GET /api/stats/resumen`, `/series`, `/obras`, `/obras/:id`) pide sesión. Para un evento nuevo, añádelo a `EVENTOS` en el controlador. La página `/privacidad` (#116), enlazada al final de la del autor, explica qué se recoge, los mensajes de contacto, la cookie del panel y los servicios externos: si algo de eso cambia, cambia también su texto y su fecha. Las páginas con slug (obras, artículos, eventos y críticas) se guardan por su id (`CON_SLUG`).
- **Contacto (#52):** `/contacto` (`components/formularioContacto.jsx`) manda el mensaje a `POST /api/contacto` (`controllers/contacto.js`), que lo envía por correo con `backend/correo.js` a `indalecio@entescultor.com` (o a `EMAIL_CONTACTO`) y no lo guarda. Límite de 5 por hora e IP, y un campo trampa (`web`) para el spam. Se enlaza como «Contactar» en el pie y al final del menú móvil. Con las claves reales de Gmail, probarlo en local envía un correo de verdad.
- **Accesibilidad (#47):** el layout público pone el `<main id='contenido'>` y el enlace «Saltar al contenido»; las páginas no añaden otro `<main>` y cada una lleva un solo `h1`. Los enlaces que son solo un icono llevan `aria-label` y las fotos de obras, el título y la serie en el `alt`.
- **Transiciones (#46):** al cambiar de página hay un fundido corto (`components/fundidoPagina.jsx`) y la foto de una obra viaja entre la serie y su página (`<ViewTransition name='foto-<id>'>` en `listaObras.jsx` y `fotosObra.jsx`); duraciones en `globals.css`. Para que sigan funcionando: `<html>` lleva `viewTransitionName: 'root'`, las dos fotos usan el mismo `TAMANO_FOTO` (`lib/obra.js`) y «Atrás» de una obra va con `scroll={false}`, porque la serie se coloca sola. No se animan los botones atrás y adelante del navegador, y la foto no viaja si sale la pantalla de carga. En `npm run dev` sale siempre: para verlo, `npx next build` y `npx next start -p 3002` en `entescultor/`. Los botones llevan `scale: 0.97` al pulsarlos. Todo respeta `prefers-reduced-motion`.
- **Caché (#51):** la web pública lee con `enCache(entidad)` (`lib/etiquetas.js`): la respuesta se guarda sin caducar y las páginas, menos la portada, se dejan hechas al desplegar (`generateStaticParams`). Se renuevan solo cuando el panel llama a `refrescarWeb(entidad)` (las obras de la portada, además, cada 5 minutos, y `/eventos` se rehace una vez al día, con los mismos datos, para mover los que ya han pasado); un cambio hecho por fuera (un script, el panel en local) no se ve hasta guardar algo de ese tipo en el panel de producción. Una lectura nueva de la web debe usar `enCache` y lanzar un error si la respuesta no es correcta, para no guardar una página vacía. El panel lee siempre sin caché (`cargarEntidad`).
- **Metadatos (#49):** cada página pública pone su título, descripción, dirección canónica e imagen al compartir con `metadatos()` (`lib/metadatos.js`); una página nueva también debe hacerlo. Las letras van con `next/font` (`lib/fuentes.js`). Para los buscadores (#50): `app/sitemap.js` (una página fija nueva se añade a `PAGINAS`), `app/robots.js` y los datos JSON-LD de autor y obras en `lib/datosEstructurados.js`.
- Las imágenes viven en **Cloudinary**: el panel las sube desde el navegador con una firma del backend (`POST /api/uploads/signature`, #30) y luego manda las URLs a la API (JSON, sin multer). Antes de subirlas, `lib/prepararFoto.js` las comprime (#37: 2560 px de lado como mucho; las ligeras se quedan igual). Al quitar una imagen, `controllers/deleteImage.js` la borra de Cloudinary si nada más la usa.

## Despliegue (importante)

- Vercel con integración de Git, con **dos proyectos**: `entescultor-entescultor` (frontend) y `entback` (backend, serverless; `backend/vercel.json` reescribe todo a `/api`).
- **Un push o merge a `main` despliega en producción automáticamente.** Las demás ramas generan *Preview deployments*.
- Por eso nunca hagas push ni merge a `main` sin la aprobación explícita del usuario. El hook `.claude/hooks/proteger-main.cjs` lo exige.

## Comandos

```bash
npm install                     # en la raíz (instala ambos workspaces)
npm run dev   -w entescultor    # frontend en http://localhost:3000
npm run build -w entescultor    # build de producción (desde Next 16 no pasa ESLint; necesita NEXT_PUBLIC_API_URL,
                                # y la API en marcha: deja hechas las páginas. Sin backend real basta una
                                # simulada que devuelva [{"texto":""}] en /api/autor y [] en lo demás)
npm run dev   -w backend        # backend local con nodemon (npm run start -w backend, sin recarga)
npm run lint                    # ESLint en todo el repo (.eslintrc.js: 2 espacios, comillas simples, sin punto y coma)
```

No hay tests automatizados todavía.

Variables de entorno, en `.env` y nunca en el repo:
- Backend: `MONGO_DB_URI`, `SECRET`, `PORT`, `CLOUDINARY_*`, `EMAIL_USER`, `EMAIL_PASS`, `FRONTEND_URL` y, opcional, `EMAIL_CONTACTO` (#52).
- Frontend: `NEXT_PUBLIC_API_URL`. Next expone solo las `NEXT_PUBLIC_*`:
  `API_URL` ya no se mapea (#67). La redirección `/inicio.php` → `/` vive en `next.config.js`.

## Flujo de trabajo

- La planificación está en GitHub Issues, con etiquetas `[F1]`–`[F6]` por fase. La hoja de ruta y el orden recomendado están en el issue **#58**.
- **Un issue → una rama → un PR**. El cuerpo del PR lleva `Closes #N`. Para trabajar un issue, usa la skill `trabajar-issue` ("haz el #N").
- Antes de cada `git commit` un hook pasa ESLint sobre los archivos del commit y lo bloquea si hay errores. `npm run lint` debe quedar siempre a 0 errores (`npx eslint --fix <archivo>` arregla casi todo).
- GitHub solo vía `gh api` (REST).

## Reglas

- No leas, edites ni subas `.env` ni secretos.
- CSS **mobile-first**: estilos base para móvil y `@media (min-width: …)` para pantallas grandes (#59). Menú móvil: overlay a pantalla completa (#60).
- Para editar una entidad usa su `PUT /:id` unificado (#33): acepta un objeto parcial, solo cambia los campos de su lista blanca y valida con el esquema del modelo (`runValidators`). En el frontend, `updateObra(id, cambios)`, `updateSerie`, etc. Las fotos van en el mismo `PUT`: `images` con la lista completa en su orden (la primera es la portada) o `image`; las que falten se borran de Cloudinary. No añadas endpoints `PUT /campo/:id` ni de imágenes: los antiguos ya no los usa nadie y están pendientes de quitar.
- `DELETE /api/series/:id` con obras pide `?moverA=<id>` o `?obras=eliminar` (409 si no). Una serie sin portada no sale en la web.
- Las funciones de `services/` deben devolver la promesa (`return axios…`) y el panel no debe mostrar éxito si la petición falla (#24).
- El año de una obra (#82) o de un hito (#54) son dos números, `anioInicio` y `anioFin` (solo si duró más de un año). En la ficha del panel y en la web es un texto («1997–1998»): conviértelo con `lib/periodo.js`. El backend lo valida con `backend/periodo.js`.
- No subas dependencias de versión mayor sin un issue que lo pida (#29).
