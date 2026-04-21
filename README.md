# Del Campo a Tu Mesa

Plataforma web para la comercialización directa de frutas colombianas entre campesinos y consumidores urbanos.

## Tecnologías

- **Backend**: Go + Gin + SQLite (modernc.org/sqlite)
- **Frontend**: React + Vite + Tailwind CSS

## Cuentas de prueba

| Rol       | Email                            | Contraseña  |
|-----------|----------------------------------|-------------|
| Admin     | admin@delcampo.co                | admin123    |
| Productor | carlos@fincalaesperanza.co       | prod123     |
| Productor | maria@fincasantaelena.co         | prod123     |
| Productor | andres@lafinca.co                | prod123     |
| Cliente   | cliente@test.co                  | cliente123  |

## Ejecutar el proyecto

### Backend (Puerto 8080)
```bash
cd backend
go run main.go
```

### Frontend (Puerto 5173)
```bash
cd frontend
npm run dev
```

Luego abre: http://localhost:5173

## Rutas principales

| Ruta                          | Descripción                        |
|-------------------------------|------------------------------------|
| `/`                           | Catálogo de productos              |
| `/producto/:id`               | Detalle del producto + QR          |
| `/producto/:id/recetas`       | Recetas específicas del producto   |
| `/producto/:id/consejos`      | Consejos de almacenamiento/salud   |
| `/producto/:id/historia`      | Historia del productor             |
| `/checkout/:productId`        | Comprar (sin cuenta requerida)     |
| `/login`                      | Iniciar sesión                     |
| `/registro`                   | Crear cuenta                       |
| `/admin`                      | Panel de administrador             |
| `/productor`                  | Portal del productor               |
| `/mi-cuenta`                  | Cuenta del cliente                 |
