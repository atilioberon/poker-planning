# Script de inicialización de MongoDB para Poker Planning
# Este script se ejecuta automáticamente cuando se inicia el contenedor por primera vez

// Crear usuario de aplicación
db.getSiblingDB('poker-planning').createUser({
  user: 'pokerapp',
  pwd: process.env.MONGO_APP_PASSWORD || 'pokerapp123',
  roles: [
    { role: 'readWrite', db: 'poker-planning' }
  ]
})

// Crear índices para la colección de usuarios
db.getSiblingDB('poker-planning').users.createIndex(
  { email: 1 },
  { unique: true }
)

db.getSiblingDB('poker-planning').users.createIndex(
  { googleId: 1 },
  { unique: true, sparse: true }
)

// Crear índices para la colección de sesiones
db.getSiblingDB('poker-planning').sessions.createIndex(
  { code: 1 },
  { unique: true }
)

db.getSiblingDB('poker-planning').sessions.createIndex(
  { facilitatorId: 1, completedAt: -1 }
)

db.getSiblingDB('poker-planning').sessions.createIndex(
  { 'participants.userId': 1, completedAt: -1 }
)

db.getSiblingDB('poker-planning').sessions.createIndex(
  { status: 1, createdAt: -1 }
)

// Crear índices para la colección de votos (si se usa)
db.getSiblingDB('poker-planning').votes.createIndex(
  { sessionId: 1, userId: 1, storyId: 1 }
)

db.getSiblingDB('poker-planning').votes.createIndex(
  { votedAt: -1 }
)

print('✅ Inicialización de MongoDB completada')
print('📊 Índices creados correctamente')