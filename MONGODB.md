# MongoDB Configuration - Poker Planning App

## Desarrollo Local (Docker)

### Inicio rápido

```bash
# Iniciar MongoDB
docker-compose up -d

# Ver logs
docker-compose logs -f mongodb

# Detener MongoDB
docker-compose down

# Detener y eliminar volúmenes (resetear datos)
docker-compose down -v
```

### Conexión

**String de conexión:**
```
mongodb://pokerapp:pokerapp123@localhost:27018/poker-planning?authSource=poker-planning
```

**Como admin (root):**
```
mongodb://admin:changeme123@localhost:27018/poker-planning?authSource=admin
```

### Variables de Entorno

Crear archivo `.env` en la raíz del proyecto:

```env
# MongoDB
MONGO_PASSWORD=tu_password_seguro_aqui
MONGO_APP_PASSWORD=tu_password_app_aqui
MONGODB_URI=mongodb://pokerapp:tu_password_app_aqui@localhost:27018/poker-planning?authSource=poker-planning
```

**⚠️ Importante:** Agregar `.env` a `.gitignore`

### Puertos

- **Puerto local:** 27018 (para evitar conflictos con MongoDB del sistema)
- **Puerto contenedor:** 27017 (puerto default de MongoDB)

### Comandos Útiles

```bash
# Conectarse con mongosh
docker exec -it poker-planning-mongo mongosh -u admin -p changeme123

# Ver bases de datos
show dbs

# Usar la base de datos
use poker-planning

# Ver colecciones
show collections

# Ver usuarios
db.users.find().pretty()

# Ver sesiones
db.sessions.find().pretty()

# Backup de datos
docker exec poker-planning-mongo mongodump --archive --db poker-planning > backup.archive

# Restaurar backup
docker exec -i poker-planning-mongo mongorestore --archive --db poker-planning < backup.archive
```

## Producción (MongoDB Atlas)

Para producción, se recomienda usar MongoDB Atlas:

1. Crear cuenta en [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Crear cluster gratuito (M0 - Free Tier)
3. Configurar network access (agregar IP del servidor)
4. Crear usuario de base de datos
5. Obtener connection string
6. Configurar en variables de entorno de producción

## Estructura de Datos

### Colección: users

```javascript
{
  _id: ObjectId,
  email: String (unique, indexed),
  password: String (hashed, solo si usa registro tradicional),
  googleId: String (unique, sparse, indexed, opcional),
  name: String,
  avatarUrl: String,
  createdAt: Date,
  lastLoginAt: Date
}
```

### Colección: sessions

```javascript
{
  _id: ObjectId,
  code: String (unique, indexed, 6 caracteres),
  name: String,
  facilitatorId: ObjectId (ref: User),
  status: String (waiting|voting|revealed|completed),
  timerDuration: Number (segundos),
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
```

### Colección: votes (opcional)

```javascript
{
  _id: ObjectId,
  sessionId: ObjectId (ref: Session, indexed),
  userId: ObjectId (ref: User, indexed),
  storyId: String,
  estimate: String,
  round: Number,
  votedAt: Date
}
```

## Troubleshooting

### El contenedor no inicia

```bash
# Ver logs
docker-compose logs mongodb

# Verificar que el puerto 27018 no esté en uso
lsof -i :27018
# o
netstat -tuln | grep 27018

# Cambiar puerto en docker-compose.yml si es necesario
```

### No puedo conectarme

```bash
# Verificar que el contenedor esté corriendo
docker ps

# Verificar healthcheck
docker inspect poker-planning-mongo | grep Health

# Probar conexión desde el contenedor
docker exec -it poker-planning-mongo mongosh -u admin -p changeme123
```

### Resetear base de datos

```bash
# Eliminar volúmenes y reiniciar
docker-compose down -v
docker-compose up -d
```

### Permisos denegados

```bash
# Verificar que el usuario existe
docker exec -it poker-planning-mongo mongosh -u admin -p changeme123 --eval "use poker-planning; db.getUsers()"

# Si no existe, ejecutar init-mongo.js manualmente
docker exec -i poker-planning-mongo mongosh poker-planning < init-mongo.js
```

## Seguridad

### En Desarrollo

- ✅ Usar Docker con puertos locales
- ✅ Cambiar passwords en `.env`
- ✅ NO commitear `.env` a git

### En Producción

- ✅ Usar MongoDB Atlas con autenticación
- ✅ Configurar IP whitelist
- ✅ Usar connection string con TLS/SSL
- ✅ Rotar credenciales regularmente
- ✅ Monitorear acceso a la base de datos

## Recursos

- [MongoDB Documentation](https://docs.mongodb.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)