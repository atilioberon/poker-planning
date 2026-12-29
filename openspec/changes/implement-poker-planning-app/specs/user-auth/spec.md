# Spec: User Authentication

## Overview

Sistema de autenticación de usuarios mediante Google OAuth 2.0, permitiendo acceso simplificado sin registros tradicionales.

## Requirements

### REQ-AUTH-001: Login con Google OAuth

**Given** un usuario no autenticado  
**When** hace clic en "Iniciar sesión con Google"  
**Then** se redirige a Google OAuth para autorización  
**And** al autorizar, se crea o actualiza el perfil del usuario en la base de datos  
**And** se establece una sesión autenticada con token JWT

### REQ-AUTH-002: Gestión de Perfil de Usuario

**Given** un usuario autenticado  
**When** el sistema obtiene sus datos de Google OAuth  
**Then** se almacena: ID de Google, email, nombre completo, URL de avatar  
**And** el perfil se marca como verificado  
**And** se puede actualizar información adicional del perfil

### REQ-AUTH-003: Persistencia de Sesión

**Given** un usuario autenticado  
**When** cierra y vuelve a abrir la aplicación  
**Then** mantiene su sesión activa (si el token JWT no ha expirado)  
**And** se restaura el contexto de la última sesión utilizada

### REQ-AUTH-004: Logout

**Given** un usuario autenticado  
**When** solicita cerrar sesión  
**Then** se invalida el token JWT  
**And** se redirige a la pantalla de login  
**And** se limpia el estado local del cliente

## Data Model

```javascript
User {
  _id: ObjectId,
  googleId: String (unique, indexed),
  email: String (unique, indexed),
  name: String,
  avatarUrl: String,
  createdAt: Date,
  lastLoginAt: Date
}
```

## Security Considerations

- **Autenticación 100% propia en MongoDB** - sin servicios externos de auth
- Tokens JWT generados y validados por nuestro backend
- Contraseñas hasheadas con bcrypt (si se usa registro tradicional)
- Tokens JWT con expiración configurable (recomendado: 7 días)
- Validación de token en cada request autenticado
- CORS configurado para permitir solo el dominio del frontend
- HTTPS obligatorio en producción
- Si se usa Google OAuth: solo para verificación inicial, no se almacenan tokens de Google
- Rate limiting en endpoints de autenticación
- Protección contra brute force

## API Endpoints

- `GET /auth/google` - Iniciar flujo OAuth con Google (redirección)
- `GET /auth/google/callback` - Callback de Google OAuth
- `GET /auth/me` - Obtener usuario actual
- `POST /auth/logout` - Cerrar sesión

## Dependencies

- Google Cloud Console (configurar OAuth 2.0 credentials)
- Biblioteca de OAuth (passport-google-oauth20 o similar)
- JWT library (jsonwebtoken)
- MongoDB para persistencia de usuarios