# Trazzo — Hábitos Elásticos y Trazabilidad de Calidad de Vida (iOS)

Aplicación móvil minimalista construida con **Expo (React Native) + TypeScript**, arquitectura **Local-First (`SQLite`)** y respuesta háptica nativa para iPhone.

## Hábitos Semilla Incluidos (`Base` y `Meta`)

1. **Dormir bien** — Base: `6 horas` · Meta: `8 horas`
2. **Meditar** — Base: `1 vez al día` · Meta: `2 veces al día`
3. **Tomar agua** — Base: `6 vasos (1.5 L)` · Meta: `8 vasos (2.0 L)`
4. **Estudiar inglés** — Base: `30 min` · Meta: `1 hora`
5. **Leer un libro** — Base: `5 páginas` · Meta: `15 páginas`

---

## Cómo abrir Trazzo en tu iPhone desde Windows (Costo $0)

1. Instala la app gratuita **Expo Go** desde el App Store en tu iPhone.
2. Asegúrate de que tu PC Windows y tu iPhone estén en la **misma red Wi-Fi**.
3. En esta carpeta ejecuta:
   ```powershell
   npx expo start
   ```
   *(Si tu red Wi-Fi bloquea conexiones locales entre dispositivos, usa `npx expo start --tunnel`).*
4. Abre la **Cámara** de tu iPhone, apunta al código QR que aparece en la terminal y toca **"Abrir en Expo Go"**.

## Vista previa inmediata en navegador (Windows)

```powershell
npm run web
```

## Estructura del Proyecto

- `App.tsx` — Shell principal iOS, estado optimista (`0 ms`) y barra flotante minimalista.
- `src/types/trazzo.ts` — Modelos tipados (`Habit`, `HabitLog`, `DailyPulse`).
- `src/db/storage.native.ts` — Motor nativo `expo-sqlite` (`trazzo_v1.db` en modo WAL) para iPhone.
- `src/db/storage.ts` — Motor espejo `AsyncStorage` para vista previa Web.
- `src/db/seedHabits.ts` — Tus 5 hábitos semilla con umbrales `Base` y `Meta`.
- `src/engine/traceability.ts` — Motor matemático de constancia elástica, correlaciones con Energía/Claridad y simulador no destructivo de 14 días.
- `src/screens/TodayScreen.tsx` — Vista diaria con tira de 7 días, tarjetas elásticas y Pulso de 5 segundos.
- `src/screens/TraceabilityScreen.tsx` — Gráfica SVG superpuesta e impacto por hábito.
- `src/screens/HabitsScreen.tsx` — Creación y edición de hábitos elásticos.
