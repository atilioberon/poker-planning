# Spec: Planning Session

## Overview

Sistema de creación, unión y gestión de sesiones de poker planning con código único alfanumérico para compartir fácilmente.

## Requirements

### REQ-SESSION-001: Crear Sesión de Planning

**Given** un usuario autenticado  
**When** hace clic en "Nueva Planning"  
**Then** se crea una nueva sesión con código alfanumérico único (6-8 caracteres)  
**And** se genera un link compartible: `{frontendUrl}/session/{code}`  
**And** el usuario creador se asigna como facilitador/owner  
**And** se puede configurar el tiempo del timer de votación (default: 60 segundos)

### REQ-SESSION-002: Código Único Alfanumérico

**Given** el sistema generando un código de sesión  
**When** se crea una nueva sesión  
**Then** el código contiene solo caracteres alfanuméricos (A-Z, 0-9)  
**And** el código tiene entre 6-8 caracteres  
**And** se verifica que no exista otro código igual (prevención de colisiones)  
**And** el código es case-insensitive (ABC123 = abc123)

### REQ-SESSION-003: Unirse a Sesión mediante Link

**Given** un usuario autenticado  
**When** accede a un link con código válido: `/session/{code}`  
**Then** se verifica que la sesión exista  
**And** se verifica que la sesión no esté finalizada  
**And** se agrega al usuario como participante  
**And** se notifica al facilitador sobre el nuevo participante  
**And** si la sesión ya está en votación, el usuario puede unirse pero no votar en esa ronda

### REQ-SESSION-004: Gestión de Participantes

**Given** una sesión activa  
**When** un usuario se une  
**Then** se registra con timestamp de entrada  
**And** se muestra en la lista de participantes activos  
**And** se puede ver su nombre y avatar  
**And** se puede remover participantes (solo el facilitador)

### REQ-SESSION-005: Estados de Sesión

**Given** una sesión de planning  
**When** se consulta su estado  
**Then** puede estar en uno de estos estados:
- `waiting`: Esperando participantes
- `voting`: Votación en progreso
- `revealed`: Resultados revelados
- `completed`: Sesión finalizada

### REQ-SESSION-006: Finalizar Sesión

**Given** una sesión activa  
**When** el facilitador hace clic en "Finalizar Sesión"  
**Then** se marca la sesión como completada  
**And** se guardan todos los resultados en la base de datos  
**And** se impiden nuevas votaciones  
**And** los participantes ven un resumen final

### REQ-SESSION-007: Historial de Sesiones del Usuario

**Given** un usuario autenticado  
**When** consulta sus sesiones pasadas  
**Then** ve una lista de sesiones donde participó o facilitó  
**And** puede ver detalles de cada sesión (fecha, participantes, resultados)

## Data Model

```javascript
Session {
  _id: ObjectId,
  code: String (unique, indexed, uppercase),
  name: String,
  facilitatorId: ObjectId (ref: User),
  status: String (waiting|voting|revealed|completed),
  timerDuration: Number (segundos, default: 60),
  participants: [{
    userId: ObjectId (ref: User),
    joinedAt: Date,
    leftAt: Date (null si aún está activo)
  }],
  stories: [{
    id: String,
    title: String,
    description: String,
    estimate: String,
    estimatedBy: ObjectId (ref: User),
    estimatedAt: Date
  }],
  currentStoryIndex: Number,
  createdAt: Date,
  completedAt: Date (null si no está completada)
}
```

## Código de Sesión - Análisis de Opciones

### Opción 1: Random Alphanumeric (Recomendada)
- **Pro**: Simple, fácil de generar
- **Con**: Posibles colisiones (mitigar con retry)
- **Implementación**: 
  ```javascript
  generateCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
  ```

### Opción 2: Base62 Encoding de ObjectId
- **Pro**: Garantiza unicidad
- **Con**: Más largo (~8-10 caracteres)
- **Implementación**: Convertir MongoDB ObjectId a base62

### Opción 3: Nanoid
- **Pro**: Corto, URL-friendly, alta entropía
- **Con**: Dependencia adicional
- **Ejemplo**: `nanoid(8)` → `V1StGXR8`

**Recomendación**: Opción 1 con verificación de unicidad en BD

## API Endpoints

- `POST /sessions` - Crear nueva sesión
- `GET /sessions/:code` - Obtener detalles de sesión por código
- `POST /sessions/:code/join` - Unirse a una sesión
- `POST /sessions/:code/leave` - Salir de una sesión
- `PATCH /sessions/:code` - Actualizar sesión (solo facilitador)
- `POST /sessions/:code/complete` - Finalizar sesión
- `GET /user/sessions` - Listar sesiones del usuario

## Real-time Considerations

- Se necesitará WebSockets (Socket.io) para:
  - Notificar nuevos participantes
  - Sincronizar inicio de votación
  - Revelar resultados simultáneamente
  - Actualizar estado del timer

## URLs

- **Crear sesión**: `{frontendUrl}/new`
- **Unirse a sesión**: `{frontendUrl}/session/{code}`
- **Ver historial**: `{frontendUrl}/history`

## Dependencies

- MongoDB para persistencia
- Socket.io para tiempo real
- Validación de códigos únicos