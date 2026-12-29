# Spec: Voting System

## Overview

Sistema de votación con cartas de estimación, revelación simultánea y timer configurable para sesiones de poker planning.

## Requirements

### REQ-VOTE-001: Cartas de Estimación

**Given** una sesión de poker planning activa  
**When** un participante ve la interfaz de votación  
**Then** ve las cartas de estimación disponibles:
- Fibonacci: `0, 1, 2, 3, 5, 8, 13, 21`
- Opcional: `?` (no seguro), `☕` (break/necesita más info)
- **And** puede seleccionar solo una carta por ronda
- **And** ve su selección resaltada antes de confirmar

### REQ-VOTE-002: Timer de Votación Configurable

**Given** una sesión de planning  
**When** el facilitador configura el timer  
**Then** puede elegir duración: 30s, 1min, 2min, 3min, 5min
- **And** el timer inicia cuando el facilitador inicia la votación
- **And** todos los participantes ven el mismo countdown
- **And** al llegar a 0, la votación se cierra automáticamente

### REQ-VOTE-003: Iniciar Votación

**Given** una sesión con participantes activos  
**When** el facilitador hace clic en "Iniciar Votación"  
**Then** se notifica a todos los participantes  
**And** se resetean las votaciones de la ronda anterior  
**And** comienza el timer visible para todos  
**And** los participantes pueden seleccionar sus cartas

### REQ-VOTE-004: Revelación Simultánea

**Given** una votación en progreso  
**When** uno de estos eventos ocurre:
1. Todos los participantes han votado, O
2. El timer llega a 0  
**Then** se revelan todas las estimaciones simultáneamente  
**And** se muestra el promedio/consenso  
**And** se resalta la estimación mayor y menor

### REQ-VOTE-005: Votos Anónimos (Opcional)

**Given** una configuración de sesión  
**When** el facilitador activa "votación anónima"  
**Then** no se muestra quién votó qué  
**And** solo se muestran las estimaciones y sus conteos  
**And** las estimaciones se revelan a todos al mismo tiempo

### REQ-VOTE-006: Re-votación

**Given** una votación revelada  
**When** el facilitador hace clic en "Re-votar"  
**Then** se resetean las votaciones  
**And** se inicia una nueva ronda de votación  
**And** el facilitador puede ajustar el timer

### REQ-VOTE-007: Gestión de Historia/Story

**Given** una sesión de planning  
**When** se agrega una historia  
**Then** tiene: título, descripción (opcional)  
**And** se puede marcar como estimada  
**And** se guarda la estimación final cuando se llega a consenso  
**And** se puede pasar a la siguiente historia

### REQ-VOTE-008: Consenso y Divergencia

**Given** una votación revelada  
**When** hay divergencia significativa (ej: votos muy dispersos: 2, 3, 8, 13)  
**Then** se resalta visualmente la divergencia  
**And** se sugiere讨论 (discusión) antes de re-votar  
**And** el facilitador puede marcar la historia como "requiere discusión"

## Data Model

```javascript
Vote {
  _id: ObjectId,
  sessionId: ObjectId (ref: Session),
  userId: ObjectId (ref: User),
  storyId: String,
  estimate: String,
  votedAt: Date,
  round: Number
}

Story {
  id: String,
  sessionId: ObjectId (ref: Session),
  title: String,
  description: String,
  estimate: String,
  estimatedBy: ObjectId (ref: User),
  estimatedAt: Date,
  requiresDiscussion: Boolean,
  order: Number
}
```

## Estados de Votación

```javascript
VotingState {
  status: 'idle' | 'active' | 'revealed',
  currentRound: Number,
  timerStartedAt: Date,
  timerDuration: Number (segundos),
  votes: [{
    userId: ObjectId,
    estimate: String,
    votedAt: Date
  }],
  revealedAt: Date (null si no está revelada)
}
```

## API Endpoints

- `POST /sessions/:code/vote/start` - Iniciar votación (solo facilitador)
- `POST /sessions/:code/vote` - Emitir voto
- `POST /sessions/:code/vote/reveal` - Forzar revelación
- `POST /sessions/:code/vote/reset` - Resetear votación (re-votar)
- `GET /sessions/:code/vote/status` - Estado actual de la votación
- `POST /sessions/:code/stories` - Agregar historia
- `PATCH /sessions/:code/stories/:id` - Actualizar historia
- `DELETE /sessions/:code/stories/:id` - Eliminar historia

## Real-time Events (Socket.io)

```javascript
// Eventos del servidor
'session:participant:joined'    // Nuevo participante
'session:vote:start'            // Votación iniciada
'session:vote:cast'             // Usuario votó (anónimo)
'session:vote:reveal'           // Resultados revelados
'session:vote:timeout'          // Timer llegó a 0
'session:timer:tick'            // Actualización del timer
'session:story:updated'         // Historia actualizada

// Eventos del cliente
'vote:cast'                     // Emitir voto
'vote:reveal'                   // Solicitar revelación (facilitador)
'vote:start'                    // Iniciar votación (facilitador)
'timer:update'                  // Actualizar timer (facilitador)
```

## UI/UX Consideraciones

### Vista de Votación
- Cartas grandes y clickeables
- Animación de "dar vuelta" la carta al seleccionar
- Countdown visible en la parte superior
- Indicador de quién ha votado (sin mostrar su voto)
- Botón "Listo, revelar" para el facilitador

### Vista de Resultados
- Carta grande con la estimación
- Nombre del votante (si no es anónimo)
- Promedio calculado automáticamente
- Highlight en mínimo y máximo

### Vista de Historia
- Lista de historias con checkbox de estimada
- Drag & drop para reordenar
- Campo para agregar nueva historia

## Dependencies

- Socket.io para tiempo real
- Frontend: React con estado local para votación optimista
- MongoDB para persistencia de votos

## Configuración de Timer

```javascript
const TIMER_PRESETS = [
  { label: '30 segundos', value: 30 },
  { label: '1 minuto', value: 60 },
  { label: '2 minutos', value: 120 },
  { label: '3 minutos', value: 180 },
  { label: '5 minutos', value: 300 }
];
```