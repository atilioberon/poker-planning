# Tasks: Poker Planning App Implementation

## Fase 1: Setup Inicial (Semana 1)

### 1.1 Configuración del Proyecto Frontend
- [x] Verificar configuración de React + Vite (ya existe)
- [ ] Configurar Tailwind CSS si no está configurado
- [ ] Instalar dependencias principales:
  - [ ] `react-router-dom` (routing)
  - [ ] `socket.io-client` (tiempo real)
  - [ ] `@tanstack/react-query` (data fetching)
  - [ ] `zustand` (estado global)
  - [ ] `axios` (HTTP client)
  - [ ] `react-hook-form` + `zod` (formularios)
- [ ] Configurar estructura de carpetas según diseño
- [ ] Configurar variables de entorno (.env)

### 1.2 Configuración del Proyecto Backend (BFF)
- [ ] Inicializar proyecto Node.js con TypeScript
- [ ] Configurar estructura de carpetas según diseño
- [ ] Instalar dependencias:
  - [ ] `express` o `fastify`
  - [ ] `mongoose` (MongoDB ODM)
  - [ ] `socket.io`
  - [ ] `passport` + `passport-google-oauth20`
  - [ ] `jsonwebtoken`
  - [ ] `cors`, `dotenv`, `helmet`
  - [ ] `zod` o `joi` (validación)
- [ ] Configurar TypeScript (tsconfig.json)
- [ ] Configurar ESLint y Prettier
- [ ] Crear .env.example

### 1.3 Configuración de Base de Datos

**Desarrollo Local: MongoDB con Docker**
- [ ] Crear archivo `docker-compose.yml` en la raíz del proyecto
- [ ] Configurar MongoDB con puerto personalizado (ej: 27018 en lugar de 27017)
- [ ] Configurar volumen persistente para datos
- [ ] Agregar variables de entorno para credenciales
- [ ] Crear script de inicialización (`init-mongo.js`)
- [ ] Probar conexión desde backend local

**Ejemplo docker-compose.yml:**
```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:7
    container_name: poker-planning-mongo
    restart: unless-stopped
    ports:
      - "27018:27017"  # Puerto 27018 local -> 27017 contenedor
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD:-changeme}
      MONGO_INITDB_DATABASE: poker-planning
    volumes:
      - mongodb_data:/data/db
      - ./init-mongo.js:/docker-entrypoint-initdb.d/init-mongo.js:ro
    networks:
      - poker-planning-network

volumes:
  mongodb_data:

networks:
  poker-planning-network:
    driver: bridge
```

**Producción: MongoDB Atlas (opcional)**
- [ ] Crear cuenta en MongoDB Atlas (free tier)
- [ ] Crear cluster y obtener connection string
- [ ] Configurar variables de entorno para producción

**Configuración de conexión en backend**
- [ ] Agregar `MONGODB_URI` a `.env`
- [ ] Configurar conexión con Mongoose
- [ ] Manejar reconexión automática
- [ ] Crear índices necesarios:
  - [ ] `sessions.code` (unique)
  - [ ] `users.googleId` (unique, si se usa OAuth)
  - [ ] `users.email` (unique)

### 1.4 Configuración de Autenticación (decidir enfoque)

**Opción A: Registro tradicional con email/contraseña**
- [ ] Implementar registro con bcrypt para hashing
- [ ] Implementar login con verificación de contraseña
- [ ] Configurar JWT para sesiones
- [ ] Agregar verificación de email (opcional)

**Opción B: Google OAuth (verificación de identidad, auth propia)**
- [ ] Crear proyecto en Google Cloud Console
- [ ] Configurar OAuth consent screen
- [ ] Crear credenciales OAuth 2.0
- [ ] Implementar callback que crea usuario en MongoDB
- [ ] Generar JWT propio después de verificación Google
- [ ] NO almacenar tokens de Google

**Opción C: Híbrido (recomendado)**
- [ ] Implementar ambas opciones
- [ ] Usuario puede registrarse con email/contraseña O con Google
- [ ] Si usa Google, crear usuario en MongoDB con googleId
- [ ] Si usa email, crear usuario en MongoDB con password hash

## Fase 2: Autenticación (Semana 2)

### 2.1 Backend - Autenticación
- [ ] Crear modelo User (User.ts)
- [ ] Configurar Passport.js con Google OAuth
- [ ] Implementar rutas de autenticación:
  - [ ] `GET /auth/google` - Iniciar flujo OAuth
  - [ ] `GET /auth/google/callback` - Callback
  - [ ] `GET /auth/me` - Usuario actual
  - [ ] `POST /auth/logout` - Logout
- [ ] Implementar middleware de autenticación JWT
- [ ] Implementar generación y validación de JWT
- [ ] Escribir tests para autenticación

### 2.2 Frontend - Autenticación
- [ ] Crear página de Login
- [ ] Implementar LoginButton con Google OAuth
- [ ] Crear hook useAuth
- [ ] Implementar Zustand store para usuario
- [ ] Configurar React Query para auth
- [ ] Implementar protección de rutas (ProtectedRoute)
- [ ] Crear UserMenu component
- [ ] Probar flujo completo de login/logout

## Fase 3: Gestión de Sesiones (Semana 3)

### 3.1 Backend - Sesiones
- [ ] Crear modelo Session (Session.ts)
- [ ] Implementar generador de código alfanumérico
- [ ] Implementar rutas de sesiones:
  - [ ] `POST /sessions` - Crear sesión
  - [ ] `GET /sessions/:code` - Obtener sesión
  - [ ] `POST /sessions/:code/join` - Unirse
  - [ ] `POST /sessions/:code/leave` - Salir
  - [ ] `PATCH /sessions/:code` - Actualizar (facilitador)
  - [ ] `POST /sessions/:code/complete` - Finalizar
  - [ ] `GET /user/sessions` - Historial
- [ ] Implementar validación de ownership
- [ ] Escribir tests para sesiones

### 3.2 Frontend - Sesiones
- [ ] Crear página Home (crear/unirse a sesión)
- [ ] Implementar CreateSessionForm
- [ ] Crear página Session
- [ ] Implementar ParticipantsList
- [ ] Implementar SessionHeader
- [ ] Crear hook useSession
- [ ] Implementar copiar link al portapapeles
- [ ] Generar QR code para sesión (opcional)
- [ ] Probar flujo completo de crear/unirse

## Fase 4: Tiempo Real con Socket.io (Semana 4)

### 4.1 Backend - Socket.io
- [ ] Configurar Socket.io server
- [ ] Implementar autenticación en handshake
- [ ] Crear sistema de rooms por sesión
- [ ] Implementar handlers de eventos:
  - [ ] `join-session`
  - [ ] `leave-session`
  - [ ] `vote:start`
  - [ ] `vote:cast`
  - [ ] `vote:reveal`
  - [ ] `timer:update`
- [ ] Implementar broadcast a rooms
- [ ] Manejar desconexiones y reconexiones
- [ ] Escribir tests para Socket.io

### 4.2 Frontend - Socket.io
- [ ] Crear servicio de Socket.io (services/socket.ts)
- [ ] Crear hook useSocket
- [ ] Implementar conexión y reconexión
- [ ] Unirse a room al entrar en sesión
- [ ] Escuchar eventos del servidor
- [ ] Emitir eventos del cliente
- [ ] Probar sincronización en tiempo real

## Fase 5: Sistema de Votación (Semana 5)

### 5.1 Backend - Votación
- [ ] Crear modelo Vote (Vote.ts)
- [ ] Implementar rutas de votación:
  - [ ] `POST /sessions/:code/vote/start` - Iniciar votación
  - [ ] `POST /sessions/:code/vote` - Emitir voto
  - [ ] `POST /sessions/:code/vote/reveal` - Revelar
  - [ ] `POST /sessions/:code/vote/reset` - Resetear
  - [ ] `GET /sessions/:code/vote/status` - Estado
- [ ] Implementar lógica de revelación simultánea
- [ ] Implementar detección de todos-votaron
- [ ] Escribir tests para votación

### 5.2 Frontend - Votación
- [ ] Crear componente VotingCard
- [ ] Implementar selección de carta
- [ ] Crear VotingTimer component
- [ ] Implementar countdown con sincronización
- [ ] Crear VoteResults component
- [ ] Implementar revelación simultánea
- [ ] Crear VotingControls (iniciar/revelar/reset)
- [ ] Implementar estado de votación optimista
- [ ] Probar flujo completo de votación

## Fase 6: Gestión de Historias (Semana 6)

### 6.1 Backend - Historias
- [ ] Implementar CRUD de historias en Session model
- [ ] Crear rutas de historias:
  - [ ] `POST /sessions/:code/stories` - Agregar
  - [ ] `PATCH /sessions/:code/stories/:id` - Actualizar
  - [ ] `DELETE /sessions/:code/stories/:id` - Eliminar
  - [ ] `PATCH /sessions/:code/stories/:id/estimate` - Marcar estimada
- [ ] Implementar reordenamiento de historias
- [ ] Escribir tests para historias

### 6.2 Frontend - Historias
- [ ] Crear StoryList component
- [ ] Crear StoryCard component
- [ ] Crear AddStoryForm
- [ ] Implementar drag & drop para reordenar (opcional)
- [ ] Implementar marcado de historia como estimada
- [ ] Conectar con backend
- [ ] Probar gestión completa de historias

## Fase 7: Persistencia y Historial (Semana 7)

### 7.1 Backend - Persistencia
- [ ] Implementar guardado automático al completar
- [ ] Crear ruta de historial con filtros
- [ ] Implementar consulta de detalles de sesión
- [ ] Optimizar queries con índices
- [ ] Implementar paginación
- [ ] Escribir tests de persistencia

### 7.2 Frontend - Historial
- [ ] Crear página History
- [ ] Implementar lista de sesiones pasadas
- [ ] Implementar filtros (fecha, facilitador)
- [ ] Implementar ordenamiento
- [ ] Crear vista de detalles de sesión
- [ ] Implementar paginación
- [ ] Probar historial completo

## Fase 8: Timer Configurable (Semana 8)

### 8.1 Backend - Timer
- [ ] Agregar campo timerDuration a Session
- [ ] Implementar actualización de timer
- [ ] Sincronizar timer con Socket.io
- [ ] Implementar timeout automático
- [ ] Escribir tests para timer

### 8.2 Frontend - Timer
- [ ] Crear VotingTimer component mejorado
- [ ] Implementar selector de duración (30s, 1m, 2m, 3m, 5m)
- [ ] Mostrar countdown visible para todos
- [ ] Implementar cierre automático al llegar a 0
- [ ] Sincronizar con servidor
- [ ] Probar timer configurable

## Fase 9: Mejoras y Pulido (Semana 9)

### 9.1 UX/UI Improvements
- [ ] Agregar animaciones de votación
- [ ] Mejorar feedback visual
- [ ] Implementar modo oscuro
- [ ] Mejorar responsive design
- [ ] Agregar loading states
- [ ] Agregar error boundaries
- [ ] Mejorar accesibilidad (a11y)

### 9.2 Features Adicionales
- [ ] Implementar votación anónima (toggle)
- [ ] Agregar confirmación antes de salir
- [ ] Implementar notificaciones de nuevos participantes
- [ ] Agregar copiar resultados al portapapeles
- [ ] Implementar atajos de teclado

### 9.3 Testing y Qualidade
- [ ] Escribir tests E2E con Playwright
- [ ] Aumentar coverage de tests unitarios
- [ ] Probar en diferentes navegadores
- [ ] Probar en dispositivos móviles
- [ ] Performance testing

## Fase 10: Deployment (Semana 10)

### 10.1 Preparación de Producción
- [ ] Configurar variables de entorno de producción
- [ ] Optimizar build de frontend
- [ ] Configurar CORS para producción
- [ ] Configurar HTTPS
- [ ] Configurar rate limiting
- [ ] Configurar logging (Winston/Pino)

### 10.2 Deployment
- [ ] Deploy frontend a Vercel/Netlify
- [ ] Deploy backend a Railway/Render
- [ ] Configurar MongoDB Atlas para producción
- [ ] Configurar Google OAuth para producción
- [ ] Configurar dominios personalizados (opcional)

### 10.3 Post-Deployment
- [ ] Probar flujo completo en producción
- [ ] Configurar monitoreo (UptimeRobot)
- [ ] Configurar error tracking (Sentry)
- [ ] Crear documentación de usuario
- [ ] Crear documentación técnica (API docs)

## Tareas Futuras (Post-MVP)

### Estadísticas y Analytics
- [ ] Dashboard de estadísticas por usuario
- [ ] Gráficos de distribuciones de estimaciones
- [ ] Métricas de tiempo por historia
- [ ] Tasa de divergencia

### Exportación
- [ ] Exportar resultados a PDF
- [ ] Exportar resultados a CSV
- [ ] Enviar resultados por email

### Colaboración
- [ ] Integración con Jira
- [ ] Integración con GitHub Issues
- [ ] Integración con Trello
- [ ] Importar historias desde CSV

### Mejoras de UX
- [ ] Modo presentación
- [ ] Templates de sesiones
- [ ] Favoritos/etiquetas de sesiones
- [ ] Búsqueda avanzada

### Mobile App
- [ ] App móvil nativa (React Native)
- [ ] Notificaciones push
- [ ] Offline support

## Estimación Total

- **MVP funcional**: 10 semanas (2.5 meses)
- **Con features avanzadas**: 14-16 semanas (3.5-4 meses)

## Dependencias Críticas

1. **Google OAuth** debe estar configurado antes de Fase 2
2. **MongoDB Atlas** debe estar listo antes de Fase 1.3
3. **Socket.io** debe estar funcionando antes de Fase 4
4. **Sistema de sesiones** debe estar completo antes de Fase 5

## Riesgos y Mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Colisiones de código | Medio | Verificación de unicidad + retry |
| Desconexiones Socket.io | Alto | Reconexión automática + fallback |
| Performance con muchas sesiones | Medio | Índices optimizados + cache |
| Seguridad JWT | Alto | Expiración corta + refresh tokens |
| Límites de MongoDB Atlas free tier | Bajo | Monitorear uso, upgrade si necesario |

---

**Notas de implementación**:
- Marcar tareas como completas con `[x]` conforme se avanza
- Crear branches por fase o feature
- Hacer code reviews antes de merge a main
- Documentar decisiones técnicas importantes
- Mantener actualizado el CHANGELOG.md