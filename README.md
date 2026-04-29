# Proyecto 2 - Bases de Datos 1

Aplicación web para gestionar el inventario y las ventas de una tienda.

El proyecto incluye:

- Frontend en React
- Backend en Node.js con Express
- Base de datos PostgreSQL
- Docker Compose
- SQL explícito sin ORM
- CRUD de productos y clientes
- Registro de ventas con transacción explícita
- Reportes visibles en la interfaz
- Exportación de reporte a CSV

## Tecnologías utilizadas

- PostgreSQL
- Node.js
- Express
- React
- Vite
- Docker
- Docker Compose

## Credenciales de base de datos

Las credenciales usadas para la calificación son:

```env
DB_USER=proy2
DB_PASSWORD=secret
DB_NAME=tienda_db


Cómo levantar el proyecto

Primero copiar el archivo de variables de entorno:

cp .env.example .env

Luego ejecutar:

docker compose up --build

El proyecto levanta tres servicios:

PostgreSQL
Backend Express
Frontend React
URLs

Frontend:

http://localhost:5173

Backend:

http://localhost:3000
Endpoints principales
Productos
GET    /productos
POST   /productos
PUT    /productos/:id
DELETE /productos/:id
Clientes
GET    /clientes
POST   /clientes
PUT    /clientes/:id
DELETE /clientes/:id
Ventas
GET    /ventas
POST   /ventas
Transacciones

El registro de ventas usa una transacción explícita.

La operación realiza:

Inicio de transacción con BEGIN.
Validación de existencia de productos.
Validación de stock suficiente.
Inserción de venta.
Inserción del detalle de venta.
Actualización del stock.
Confirmación con COMMIT.
Manejo de errores con ROLLBACK.
Reportes disponibles

La interfaz muestra los siguientes reportes:

Productos por categoría
Usa JOIN, GROUP BY y funciones de agregación.
Vista de ventas
Usa una VIEW llamada vista_resumen_ventas.
Productos sobre el precio promedio
Usa una subquery.
Clientes con compras
Usa una subquery con IN.
Top productos vendidos
Usa una CTE con WITH.
Exportación a CSV

El reporte de productos por categoría puede exportarse a CSV desde la interfaz web.

Archivos SQL

Los scripts SQL se encuentran en la carpeta:

database/

Los archivos se ejecutan automáticamente en este orden:

01_schema.sql
02_seed.sql
03_indexes.sql
04_views.sql
Reiniciar la base de datos desde cero

Para borrar los datos y reconstruir la base:

docker compose down -v
docker compose up --build
