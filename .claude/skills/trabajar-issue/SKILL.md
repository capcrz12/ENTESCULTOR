---
name: trabajar-issue
description: Implementa un issue de GitHub de ENTESCULTOR en commits pequeños que el usuario revisa uno a uno (leerlo, crear rama, plan de commits, implementar, verificar, revisión, push y PR). Úsala cuando el usuario diga "haz el #N", "trabaja el issue N", "empieza el #N" o similar.
---

# Trabajar un issue de ENTESCULTOR

Argumento: el número del issue (por ejemplo `42` o `#42`). Si no lo dan, pregunta cuál, o propón el siguiente según el orden de #58.

## 1. Entender el issue

```bash
gh api repos/capcrz12/ENTESCULTOR/issues/N --jq '{title, state, labels: [.labels[].name], milestone: .milestone.title, body}'
gh api "repos/capcrz12/ENTESCULTOR/issues/N/comments?per_page=100" --jq '.[] | {user: .user.login, body}'
```

- Si está cerrado, avisa y para.
- Si depende de otro issue abierto ("depende de #X", "después de #X"), avisa al usuario antes de seguir.
- Lee el código afectado antes de cambiar nada. Si el issue deja una decisión de diseño abierta, pregunta antes de implementar.

## 2. Rama

Sal siempre de `main` actualizada, salvo que la sesión imponga otra rama de trabajo; en ese caso usa esa.

```bash
git fetch origin main
git checkout -b issue-N-descripcion-corta origin/main
```

## 3. Plan de commits

Antes de programar, propón en el chat la lista de commits y espera a que el usuario la apruebe. Cada uno es una sola idea, funciona por sí solo y se puede revisar de una sentada.

Los pasos 4, 5 y 6 se repiten con cada commit.

## 4. Implementar un commit

- Sigue las reglas de `CLAUDE.md`: mobile-first, español, no tocar `.env`, endpoints según #33.
- Cambios pequeños y centrados en el issue. Si encuentras otro problema, anótalo para el resumen en lugar de arreglarlo aquí.

## 5. Verificar

```bash
npx eslint <archivos tocados>            # sin errores; usa --fix para los de estilo
npm run build -w entescultor             # si tocaste el frontend
node -e "require('./backend/api/index.js')"   # carga básica si tocaste el backend (sin .env puede fallar la conexión a Mongo: es normal)
```

Si el cambio es visual, arranca `npm run dev -w entescultor` y comprueba la página con Playwright a 390px (móvil) y a 1280px (escritorio).

## 6. Commit, revisión y push

- Mensaje en español, en imperativo, con la referencia: `Arregla el logout para borrar el token (#26)`.
- El hook de ESLint bloqueará el commit si hay errores: corrígelos, no los saltes.
- Haz el commit en local y **para**: ni push ni el commit siguiente. Explica en el chat qué cambia, en qué archivos y el porqué de todo lo que no sea obvio.
- Si el usuario pide cambios, corrige ese mismo commit (`git commit --amend`: aún no está subido) y vuelve a enseñarlo.
- Cuando lo confirme, haz push a la rama del issue y sigue con el siguiente. **Nunca** hagas push ni merge a `main`: eso despliega en producción y necesita la aprobación del usuario.

## 7. Pull request (solo si el usuario lo pide o ya lo autorizó para este flujo)

```bash
gh api repos/capcrz12/ENTESCULTOR/pulls -f title="<título del issue>" -f head="<rama>" -f base=main -f body="$(cat <<'EOF'
## Qué cambia
- …

## Cómo probarlo
1. …

## Capturas
(si es visual: móvil y escritorio)

Closes #N
EOF
)"
```

## 8. Resumen al usuario

Al acabar el último commit. En español y breve: qué se ha hecho, cómo se ha verificado (lint, build, capturas), el enlace al PR o a la rama, y cualquier cosa pendiente o problema que hayas visto por el camino. El merge lo hace el usuario: Vercel desplegará en producción al mergear.
