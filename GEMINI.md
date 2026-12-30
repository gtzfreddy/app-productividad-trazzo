# Reglas del Proyecto — Trazzo (app-productividad-trazzo)

## Despliegue automático al servidor Linux con Docker (GitOps)

Siempre que el usuario pida cambios de código o diseño en **Trazzo**, una vez verificados localmente (`npx tsc --noEmit`), súbelos y despliégalos automáticamente siguiendo este flujo:

1. **Commit limpio:** hacer `git add` solo de archivos de código/configuración (nunca incluir `.env` ni credenciales).
2. **Push a GitHub:** `git push origin main` (`git@github.com:gtzfreddy/app-productividad-trazzo.git`).
3. **Actualización en el servidor Linux (`gtzfreddy@192.168.1.3`):**
   - Ejecutar `cd ~/app-productividad-trazzo && git pull --ff-only origin main`.
   - Si solo cambiaron archivos en `src/`, `App.tsx`, `app.json` o `assets/`, los volúmenes montados en `docker-compose.yml` los reflejan directo; ejecutar `docker compose restart trazzo` para asegurar recarga limpia del bundle.
   - Si cambió `package.json` o `Dockerfile`, ejecutar `docker compose up -d --build && docker image prune -f` (cuidando el espacio en disco del servidor).
4. **Verificación y lectura de errores en vivo:**
   - Comprobar estado y logs recientes del iPhone con `docker logs --tail 40 trazzo-expo` y verificar que `http://127.0.0.1:8081/status` responda `packager-status:running`.
