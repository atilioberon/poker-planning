# Convención de Commits

Este proyecto utiliza [Conventional Commits](https://www.conventionalcommits.org/) con [Commitizen](https://commitizen-tools.github.io/commitizen/).

## Formato

```
<type>(<scope>): <subject>

<body>

<footer>
```

## Tipos permitidos

- **feat**: Nueva funcionalidad
- **fix**: Corrección de bug
- **docs**: Cambios en documentación
- **style**: Cambios de formato (sin cambios de código)
- **refactor**: Refactorización de código
- **test**: Agregar o modificar tests
- **chore**: Cambios en build, configuración, dependencias, etc.
- **perf**: Mejoras de rendimiento
- **ci**: Cambios en CI/CD

## Ejemplos

```bash
feat(auth): agregar login con Google OAuth
fix(session): corregir generación de código único
docs: actualizar README con instrucciones de instalación
chore: agregar configuración de Docker para MongoDB
refactor(api): simplificar middleware de autenticación
```

## Instalación de Commitizen

```bash
npm install -g commitizen
```

## Uso

```bash
# Usar commitizen interactivo
git cz

# O usar commit normal con formato convencional
git commit -m "feat(auth): agregar login con Google OAuth"
```

## Configuración

Este proyecto usa `cz-conventional-changelog` como adaptador.