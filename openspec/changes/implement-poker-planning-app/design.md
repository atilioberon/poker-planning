# Design: Poker Planning App

## Overview

Diseño técnico para una aplicación de poker planning con React + Vite frontend, BFF (Backend for Frontend) con Node.js/Express, MongoDB para persistencia, y Socket.io para tiempo real.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         FRONTEND                            │
│  React + Vite + Tailwind CSS                               │
│  - React Router (navegación)                                │
│  - Socket.io-client (tiempo real)                          │
│  - React Query / SWR (data fetching)                       │
│  - Zustand / Context API (estado global)                   │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ HTTPS/WSS
                           │
┌─────────────────────────────────────────────────────────────┐
│                    BFF (Backend for Frontend)               │
│  Node.js + Express/Fastify                                 │
│  - REST API endpoints                                      │
│  - Socket.io server (tiempo real)                          │
│  - Autenticación JWT                                       │
│  - Validación de requests                                  │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ MongoDB Protocol
                           │
┌─────────────────────────────────────────────────────────────┐
│                      MongoDB                                │
│  - Users collection                                        │
│  - Sessions collection                                     │
│  - Votes collection (opcional)                             │
└─────────────────────────────────────────────────────────────┘
```

## Stack Tecnológico

### Frontend
- **Framework**: React 18+ con Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **State Management**: Zustand (ligero y simple)
- **Data Fetching**: React Query (TanStack Query)
- **Real-time**: Socket.io-client
- **Forms**: React Hook Form + Zod
- **Type Safety**: TypeScript (recomendado)

### Backend (BFF)
- **Runtime**: Node.js 20+ LTS
- **Framework**: Express.js o Fastify
- **Language**: TypeScript (recomendado)
- **Real-time**: Socket.io
- **Auth**: Passport.js + jsonwebtoken
- **Validation**: Joi o Zod
- **ORM/ODM**: Mongoose (para MongoDB)

### Base de Datos
- **Database**: MongoDB 6+
- **Driver**: Mongoose ODM
- **Hosting**: MongoDB Atlas (free tier disponible)

### Infraestructura
- **Frontend Hosting**: Vercel, Netlify, o GitHub Pages
- **Backend Hosting**: Railway, Render, o VPS propio
- **Database (Dev)**: MongoDB con Docker (puerto 27018 para evitar conflictos)
- **Database (Prod)**: MongoDB Atlas
- **OAuth**: Google Cloud Console (opcional)

## Componentes Principales

### Frontend Components

```
src/
├── components/
│   ├── auth/
│   │   ├── LoginButton.tsx
│   │   └── UserMenu.tsx
│   ├── session/
│   │   ├── CreateSessionForm.tsx
│   │   ├── SessionJoin.tsx
│   │   ├── ParticipantsList.tsx
│   │   └── SessionHeader.tsx
│   ├── voting/
│   │   ├── VotingCard.tsx
│   │   ├── VotingTimer.tsx
│   │   ├── VoteResults.tsx
│   │   └── VotingControls.tsx
│   └── stories/
│       ├── StoryList.tsx
│       ├── StoryCard.tsx
│       └── AddStoryForm.tsx
├── pages/
│   ├── Login.tsx
│   ├── Home.tsx
│   ├── Session.tsx
│   └── History.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useSession.ts
│   └── useSocket.ts
├── services/
│   ├── api.ts
│   └── socket.ts
├── store/
│   └── useStore.ts
└── types/
    └── index.ts
```

### Backend Structure

```
server/
├── src/
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── sessions.ts
│   │   └── votes.ts
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── sessionController.ts
│   │   └── voteController.ts
│   ├── models/
│   │   ├── User.ts
│   │   ├── Session.ts
│   │   └── Vote.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   └── validation.ts
│   ├── socket/
│   │   ├── handlers.ts
│   │   └── rooms.ts
│   ├── utils/
│   │   ├── codeGenerator.ts
│   │   └── jwt.ts
│   ├── config/
│   │   ├── database.ts
│   │   └── passport.ts
│   └── index.ts
├── .env.example
└── package.json
```

## Decisiones Técnicas

### 1. Código de Sesión: Random Alphanumeric

**Decisión**: Usar 6 caracteres alfanuméricos mayúsculas  
**Razón**:
- Fácil de recordar y compartir
- 36^6 = ~2.1 billones de combinaciones (suficiente)
- Case-insensitive para UX amigable

**Implementación**:
```typescript
function generateSessionCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  do {
    code = Array.from({ length: 6 }, () => 
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join('');
  } while (await sessionExists(code));
  return code;
}
```

### 2. Tiempo Real: Socket.io vs Polling

**Decisión**: Socket.io  
**Razón**:
- Latencia baja para voting en tiempo real
- Manejo automático de reconexión
- Rooms para aislar sesiones
- Fallback automático a long-polling si WebSocket no disponible

**Configuración**:
```typescript
// Server
const io = new Socket.Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL,
    credentials: true
  }
});

// Rooms por sesión
io.on('connection', (socket) => {
  socket.on('join-session', (sessionCode) => {
    socket.join(`session:${sessionCode}`);
  });
});
```

### 3. Autenticación: 100% Propia en MongoDB

**Decisión**: JWT tokens generados por nuestro backend, sin servicios externos  
**Razón**:
- Control total sobre el sistema de autenticación
- Sin dependencias de Firebase, Auth0, o similares
- Stateless, escala mejor que sesiones en servidor
- Funciona bien con Socket.io (auth en handshake)
- Fácil de revocar con blacklist si es necesario
- Si se usa Google OAuth: solo para verificar identidad inicial, luego creamos usuario propio en MongoDB

**Socket.io Auth**:
```typescript
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  try {
    const user = jwt.verify(token, SECRET);
    socket.user = user;
    next();
  } catch (err) {
    next(new Error('Unauthorized'));
  }
});
```

### 4. Estado Global: Zustand vs Redux

**Decisión**: Zustand  
**Razón**:
- API minimalista
- Menos boilerplate que Redux
- Performance excelente
- Fácil testing

**Ejemplo**:
```typescript
const useStore = create<State>((set) => ({
  user: null,
  session: null,
  votes: [],
  setUser: (user) => set({ user }),
  setSession: (session) => set({ session }),
}));
```

### 5. Data Fetching: React Query

**Decisión**: TanStack Query (React Query)  
**Razón**:
- Cache automático
- Refetch en background
- Optimistic updates
- Loading/Error states integrados

**Ejemplo**:
```typescript
const { data: session } = useQuery({
  queryKey: ['session', code],
  queryFn: () => api.getSession(code),
  enabled: !!code,
});
```

## Flujo de Datos

### Crear Sesión
```
1. Usuario autenticado hace clic "Nueva Planning"
2. Frontend envía POST /sessions
3. Backend genera código único
4. Crea Session en MongoDB
5. Retorna { code, sessionUrl }
6. Frontend muestra QR code y link copiable
```

### Unirse a Sesión
```
1. Usuario accede a /session/ABC123
2. Frontend valida que usuario está autenticado
3. Envía POST /sessions/ABC123/join
4. Backend agrega participante
5. Emite socket event a todos en la room
6. Frontend actualiza lista de participantes
```

### Votación
```
1. Facilitador inicia votación
2. Backend emite 'vote:start' a todos
3. Participantes seleccionan carta
4. Frontend emite 'vote:cast' via socket
5. Backend guarda voto en MongoDB
6. Backend emite 'vote:cast' (anónimo)
7. Si todos votaron o timer=0:
   - Backend emite 'vote:reveal'
   - Frontend muestra resultados
```

## Seguridad

### Autenticación
- **100% propia en MongoDB** - sin servicios externos de auth
- Contraseñas hasheadas con bcrypt (si se usa registro tradicional)
- JWT con expiración de 7 días
- Refresh tokens (fase futura)
- Opcional: Google OAuth solo para verificación inicial de identidad

### Autorización
- Middleware de auth en todas las rutas protegidas
- Validación de ownership (facilitador puede modificar)
- Validación de membership (solo participantes pueden votar)

### Validación
- Validación de inputs con Zod/Joi
- Sanitización de strings
- Rate limiting en endpoints sensibles (especialmente login/registro)
- Protección contra brute force

### CORS
```typescript
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));
```

## Escalabilidad

### Vertical (corto plazo)
- MongoDB indexes optimizados
- Redis para sesiones si es necesario
- Cache de sesiones activas en memoria

### Horizontal (largo plazo)
- Socket.io con Redis adapter para múltiples instancias
- Load balancer con sticky sessions
- MongoDB replica set

## Monitoreo y Logging

- **Logs**: Winston o Pino
- **Error Tracking**: Sentry
- **Analytics**: Mixpanel o Google Analytics
- **Uptime**: UptimeRobot

## Testing

- **Frontend**: Vitest + React Testing Library
- **Backend**: Jest + Supertest
- **E2E**: Playwright (fase futura)

## Deployment

### Frontend
```bash
# Build
npm run build

# Deploy a Vercel
vercel --prod
```

### Backend
```bash
# Build
npm run build

# Deploy a Railway
railway up
```

### Database
- MongoDB Atlas free tier (512MB)
- Automáticas backups
- Monitoring incluido

## Costos Estimados (Mensuales)

- **MongoDB Atlas**: $0 (free tier suficiente para MVP)
- **Frontend Hosting**: $0 (Vercel free tier)
- **Backend Hosting**: $0-5 (Railway free/cheap tier)
- **Google OAuth**: $0 (gratis hasta límites altos)
- **Total**: ~$0-5/mes para MVP

## Roadmap Técnico

### Fase 1: MVP (4-6 semanas)
- [ ] Setup inicial de proyectos (frontend + backend)
- [ ] Autenticación con Google OAuth
- [ ] CRUD básico de sesiones
- [ ] Sistema de votación simple
- [ ] Persistencia de resultados

### Fase 2: Mejoras (2-3 semanas)
- [ ] Timer configurable
- [ ] Votación anónima
- [ ] Historial de sesiones
- [ ] Re-votación

### Fase 3: Features Avanzadas (4-6 semanas)
- [ ] Estadísticas y métricas
- [ ] Exportación de resultados (PDF/CSV)
- [ ] Notificaciones por email
- [ ] Modo oscuro

### Fase 4: Escalabilidad (ongoing)
- [ ] Optimizaciones de performance
- [ ] Testing E2E
- [ ] Documentación API
- [ ] Monitoring y analytics

## Riesgos Técnicos

1. **Colisiones de código de sesión**
   - Mitigación: Verificación de unicidad + retry
   
2. **Desconexiones de Socket.io**
   - Mitigación: Reconexión automática + fallback a polling
   
3. **Performance con muchas sesiones simultáneas**
   - Mitigación: Índices optimizados + cache
   
4. **Seguridad de tokens JWT**
   - Mitigación: Expiración corta + refresh tokens

## Referencias

- [Socket.io Docs](https://socket.io/docs/)
- [Mongoose Best Practices](https://mongoosejs.com/docs/tutorials.html)
- [React Query Docs](https://tanstack.com/query/latest)
- [OAuth 2.0 con Google](https://developers.google.com/identity/protocols/oauth2)