# Reacción Ranking UI

Frontend mínimo de validación para el ranking FOCO, conectado por defecto a:

- `https://mefin-test.reaccion.org.py/api`

## Qué incluye

- listado del ranking con selector de período
- ficha municipal básica
- KPIs principales
- PCP e IPP
- escuelas en riesgo
- contratos y detalle contractual básico

## Variables de entorno

Opcional:

```bash
VITE_API_BASE_URL=https://mefin-test.reaccion.org.py/api
```

## Desarrollo

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy

El repo incluye `vercel.json` para que las rutas SPA funcionen correctamente en Vercel.
