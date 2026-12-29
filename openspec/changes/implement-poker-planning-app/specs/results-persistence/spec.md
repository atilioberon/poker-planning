# Spec: Results Persistence

## Overview

Sistema de almacenamiento y consulta del historial de resultados de sesiones de poker planning.

## Requirements

### REQ-PERSIST-001: Guardado Automático de Resultados

**Given** una sesión que se está completando  
**When** el facilitador finaliza la sesión  
**Then** se guardan automáticamente todos los resultados en MongoDB:
- Estimaciones de cada historia
- Participantes de la sesión
- Duración total de la sesión
- Timestamp de finalización  
**And** se marca la sesión como `completed`  
**And** no se pueden hacer cambios posteriores

### REQ-PERSIST-002: Estructura de Resultados

**Given** una sesión completada  
**When** se consulta en la base de datos  
**Then** se tiene acceso a:
```javascript
CompletedSession {
  _id: ObjectId,
  code: String,
  name: String,
  facilitatorId: ObjectId (ref: User),
  participants: [{
    userId: ObjectId (ref: User),
    name: String,
    email: String,
    avatarUrl: String,
    joinedAt: Date
  }],
  stories: [{
    title: String,
    description: String,
    estimate: String,
    votes: [{
      userId: ObjectId,
      estimate: String
    }],
    estimatedAt: Date,
    requiresDiscussion: Boolean
  }],
  totalDuration: Number (minutos),
  startedAt: Date,
  completedAt: Date
}
```

### REQ-PERSIST-003: Consulta de Historial

**Given** un usuario autenticado  
**When** consulta su historial  
**Then** ve una lista paginada de sesiones completadas donde participó  
**And** puede filtrar por:
- Rango de fechas
- Nombre de facilitador
- Estado (completada, cancelada)  
**And** puede ordenar por fecha (más reciente primero)

### REQ-PERSIST-004: Detalles de Sesión Pasada

**Given** una sesión completada  
**When** el usuario hace clic en una sesión del historial  
**Then** ve un resumen detallado:
- Lista de participantes con sus avatares
- Todas las historias con sus estimaciones finales
- Distribución de votos por historia
- Tiempo total de la sesión
- Opción de exportar resultados (CSV/PDF - fase futura)

### REQ-PERSIST-005: Estadísticas y Métricas (Fase Futura)

**Given** múltiples sesiones completadas  
**When** se consultan estadísticas  
**Then** se pueden calcular:
- Promedio de estimaciones por usuario
- Historia más estimada (por tiempo o complejidad)
- Tasa de divergencia (frecuencia de re-votaciones)
- Tiempo promedio de votación por historia
- Participación por usuario

### REQ-PERSIST-006: Integridad de Datos

**Given** una sesión guardada  
**When** se consulta  
**Then** todos los datos están completos y consistentes  
**And** las referencias a usuarios son válidas  
**And** no hay votos huérfanos  
**And** el código de sesión remains único

## Data Model

```javascript
// Colección: sessions
Session {
  _id: ObjectId,
  code: String (unique, indexed),
  name: String,
  facilitatorId: ObjectId (ref: User, indexed),
  status: String (waiting|voting|revealed|completed),
  timerDuration: Number,
  participants: [{
    userId: ObjectId (ref: User),
    joinedAt: Date,
    leftAt: Date
  }],
  stories: [Story],
  currentStoryIndex: Number,
  createdAt: Date,
  completedAt: Date,
  totalDuration: Number
}

// Colección: votes (opcional, para análisis detallado)
Vote {
  _id: ObjectId,
  sessionId: ObjectId (ref: Session, indexed),
  userId: ObjectId (ref: User, indexed),
  storyId: String,
  estimate: String,
  round: Number,
  votedAt: Date
}
```

## API Endpoints

- `GET /user/sessions` - Listar sesiones del usuario (con filtros y paginación)
- `GET /sessions/:code` - Obtener detalles de una sesión específica
- `GET /sessions/:code/results` - Obtener solo resultados de sesión completada
- `GET /user/stats` - Estadísticas del usuario (fase futura)

## Queries MongoDB Útiles

```javascript
// Sesiones donde el usuario participó
db.sessions.find({
  'participants.userId': userId,
  status: 'completed'
}).sort({ completedAt: -1 })

// Sesiones facilitadas por el usuario
db.sessions.find({
  facilitatorId: userId,
  status: 'completed'
}).sort({ completedAt: -1 })

// Estadísticas de estimaciones
db.sessions.aggregate([
  { $match: { status: 'completed' } },
  { $unwind: '$stories' },
  { $group: {
    _id: '$stories.estimate',
    count: { $sum: 1 }
  }}
])
```

## Índices Recomendados

```javascript
// En sessions
db.sessions.createIndex({ code: 1 }, { unique: true })
db.sessions.createIndex({ facilitatorId: 1, completedAt: -1 })
db.sessions.createIndex({ 'participants.userId': 1, completedAt: -1 })
db.sessions.createIndex({ status: 1, createdAt: -1 })

// En votes (si se usa colección separada)
db.votes.createIndex({ sessionId: 1, userId: 1, storyId: 1 })
db.votes.createIndex({ votedAt: -1 })
```

## Retención de Datos

- **Sesiones completadas**: Se conservan indefinidamente
- **Sesiones abandonadas**: Se pueden limpiar después de 30 días
- **Votos individuales**: Si se guardan por separado, limpiar después de 90 días

## Backup y Recuperación

- Backups automáticos de MongoDB (recomendado: diario)
- Posibilidad de exportar sesiones a JSON para archival
- Soft delete en lugar de hard delete (flag `deleted: true`)

## Dependencias

- MongoDB con índices optimizados
- Autenticación para validar acceso a sesiones
- Posible integración con servicios de analytics (fase futura)