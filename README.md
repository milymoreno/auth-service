# Auth Service

Microservicio de autenticación con arquitectura hexagonal y clean architecture.

## Estructura

```
src/
├── domain/              # Lógica de negocio pura
│   ├── entities/        # Entidades del dominio
│   ├── repositories/    # Interfaces (ports)
│   └── services/        # Servicios de dominio
├── application/         # Casos de uso
│   ├── use-cases/       # Lógica de aplicación
│   └── dto/             # Data Transfer Objects
└── infrastructure/      # Adaptadores
    ├── database/        # Implementación de repositorios
    ├── http/            # API REST
    │   ├── controllers/ # Controladores HTTP
    │   ├── routes/      # Definición de rutas
    │   └── middlewares/ # Middlewares Express
    └── config/          # Configuración
```

## Instalación

```bash
# Instalar dependencias
npm install

# Copiar variables de entorno
cp .env.example .env

# Editar .env con tus credenciales
```

## Uso

```bash
# Desarrollo
npm run dev

# Producción
npm start

# Tests
npm test
```

## API Endpoints

### POST /api/auth/register
Registrar nuevo usuario

### POST /api/auth/login
Autenticar usuario

### GET /api/auth/validate
Validar token JWT

### GET /api/auth/me
Obtener usuario autenticado
