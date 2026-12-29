# Proposal

## Why

Los equipos de desarrollo necesitan una forma eficiente y colaborativa de estimar historias de usuario durante las sesiones de planning poker. Las herramientas actuales carecen de funcionalidades integradas como timers configurables, generación de links simples para unirse a sesiones, y persistencia automática de resultados. Esta aplicación eliminará la fricción de coordinar estimaciones presenciales o a través de herramientas genéricas no diseñadas específicamente para poker planning.

## What Changes

- **Nueva aplicación completa**: Sistema de poker planning con estimación colaborativa en tiempo real
- **Autenticación con Google**: Login simplificado usando cuentas de Gmail para eliminar barreras de registro
- **Sesiones de planning**: Creación de sesiones con código alfanumérico corto para compartir
- **Unión mediante link**: Acceso a sesiones vía URL con código identificable (ej: `/session/ABC123`)
- **Sistema de votación con timer**: Timer configurable para limitar tiempo de votación
- **Revelación simultánea**: Las estimaciones se revelan solo cuando todos votan o termina el timer
- **Persistencia de resultados**: Guardado automático de resultados al finalizar cada sesión
- **BFF (Backend for Frontend)**: API intermedia entre frontend React y MongoDB
- **Base de datos MongoDB**: Almacenamiento de usuarios, sesiones, y resultados

## Capabilities

### New Capabilities

- `user-auth`: Autenticación de usuarios mediante Google OAuth, gestión de perfiles de usuario
- `planning-session`: Creación, unión y gestión de sesiones de poker planning con código único
- `voting-system`: Sistema de votación con cartas de estimación, revelación simultánea y timer configurable
- `results-persistence`: Almacenamiento y consulta del historial de resultados de sesiones

### Modified Capabilities

Ninguna (proyecto nuevo)

## Impact

- **Frontend**: Aplicación React + Vite con Tailwind CSS (ya configurado)
- **Backend**: Nuevo servicio BFF (Node.js/Express o similar) para API REST
- **Base de datos**: MongoDB para persistencia de datos
- **Autenticación**: Integración con Google OAuth 2.0
- **Infraestructura**: Configuración de CORS, manejo de sesiones en tiempo real (posiblemente WebSockets para sincronización)
- **Dependencias**: 
  - Frontend: React Router, posiblemente Socket.io-client
  - Backend: Express/Fastify, MongoDB driver, Passport.js o similar para OAuth

---

**Notas de diseño para próximas fases:**

- El código de sesión será alfanumérico corto (6-8 caracteres) para URLs fáciles de compartir
- El timer de votación será configurable por sesión (ej: 30s, 1min, 2min)
- Se necesita definir si el tiempo real será vía WebSockets o polling
- Estrategia de generación de códigos únicos (prevención de colisiones)