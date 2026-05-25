const express = require("express");
const cors = require("cors");
const session = require("express-session");
const dotenv = require("dotenv");
const { PrismaClient } = require("@prisma/client");

dotenv.config();

const app = express();
const prisma = new PrismaClient();

app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "proyecto3_secret",
    resave: false,
    saveUninitialized: false
  })
);

function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ error: "Debe iniciar sesión" });
  }
  next();
}

function requireRole(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.session.user) {
      return res.status(401).json({ error: "Debe iniciar sesión" });
    }

    if (!rolesPermitidos.includes(req.session.user.rol)) {
      return res.status(403).json({ error: "No tiene permisos para esta acción" });
    }

    next();
  };
}

app.get("/", (req, res) => {
  res.json({ message: "Backend Proyecto 3 funcionando" });
});

app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const usuario = await prisma.usuarios.findUnique({
      where: { username }
    });

    if (!usuario || usuario.password !== password) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    req.session.user = {
      id: usuario.id,
      username: usuario.username,
      rol: usuario.rol,
      empleado_id: usuario.empleado_id
    };

    res.json({
      message: "Login exitoso",
      user: req.session.user
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/logout", requireLogin, (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Sesión cerrada correctamente" });
  });
});

app.get("/me", requireLogin, (req, res) => {
  res.json(req.session.user);
});

app.get(
  "/productos",
  requireRole("admin", "gerente", "vendedor", "inventario", "reportes"),
  async (req, res) => {
    try {
      const productos = await prisma.productos.findMany({
        include: {
          categorias: true,
          proveedores: true
        }
      });

      res.json(productos);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

app.post(
  "/productos",
  requireRole("admin", "gerente", "inventario"),
  async (req, res) => {
    try {
      const { nombre, precio, stock, categoria_id, proveedor_id } = req.body;

      const producto = await prisma.productos.create({
        data: {
          nombre,
          precio,
          stock,
          categoria_id,
          proveedor_id
        }
      });

      res.json(producto);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

app.put(
  "/productos/:id",
  requireRole("admin", "gerente", "inventario"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      const { nombre, precio, stock, categoria_id, proveedor_id } = req.body;

      const producto = await prisma.productos.update({
        where: { id },
        data: {
          nombre,
          precio,
          stock,
          categoria_id,
          proveedor_id
        }
      });

      res.json(producto);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

app.delete(
  "/productos/:id",
  requireRole("admin"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      await prisma.productos.delete({
        where: { id }
      });

      res.json({ message: "Producto eliminado" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

app.get(
  "/clientes",
  requireRole("admin", "gerente", "vendedor", "reportes"),
  async (req, res) => {
    try {
      const clientes = await prisma.clientes.findMany();
      res.json(clientes);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

app.post(
  "/clientes",
  requireRole("admin", "gerente", "vendedor"),
  async (req, res) => {
    try {
      const { nombre, correo, telefono } = req.body;

      const cliente = await prisma.clientes.create({
        data: {
          nombre,
          correo,
          telefono
        }
      });

      res.json(cliente);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

app.post(
  "/sp/productos",
  requireRole("admin", "gerente", "inventario"),
  async (req, res) => {
    try {
      const { nombre, precio, stock, categoria_id, proveedor_id } = req.body;

      await prisma.$executeRaw`
        CALL sp_crear_producto(
          ${nombre}::varchar,
          ${precio}::numeric,
          ${stock}::int,
          ${categoria_id}::int,
          ${proveedor_id}::int
        )
      `;

      res.json({ message: "Producto creado por stored procedure" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

app.post(
  "/sp/stock",
  requireRole("admin", "gerente", "inventario"),
  async (req, res) => {
    try {
      const { producto_id, cantidad } = req.body;

      await prisma.$executeRaw`
        CALL sp_actualizar_stock(${producto_id}::int, ${cantidad}::int)
      `;

      res.json({ message: "Stock actualizado por stored procedure" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

app.post(
  "/sp/clientes",
  requireRole("admin", "gerente", "vendedor"),
  async (req, res) => {
    try {
      const { nombre, correo, telefono } = req.body;

      await prisma.$executeRaw`
        CALL sp_registrar_cliente(${nombre}::varchar, ${correo}::varchar, ${telefono}::varchar)
      `;

      res.json({ message: "Cliente registrado por stored procedure" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

app.delete(
  "/sp/productos/:id",
  requireRole("admin"),
  async (req, res) => {
    try {
      const producto_id = Number(req.params.id);

      await prisma.$executeRaw`
        CALL sp_eliminar_producto(${producto_id}::int)
      `;

      res.json({ message: "Producto eliminado por stored procedure" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

app.post(
  "/sp/ventas",
  requireRole("admin", "gerente", "vendedor"),
  async (req, res) => {
    try {
      const { cliente_id, producto_id, cantidad } = req.body;
      const empleado_id = req.session.user.empleado_id;

      const result = await prisma.$queryRaw`
        CALL sp_registrar_venta(
          ${cliente_id}::int,
          ${empleado_id}::int,
          ${producto_id}::int,
          ${cantidad}::int,
          NULL,
          NULL
        )
      `;

      res.json({
        message: "Stored procedure ejecutado",
        result
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

app.get(
  "/reportes/ventas",
  requireRole("admin", "gerente", "reportes"),
  async (req, res) => {
    try {
      const reporte = await prisma.$queryRaw`
        SELECT 
          v.id AS venta_id,
          v.fecha,
          c.nombre AS cliente,
          e.nombre AS empleado,
          p.nombre AS producto,
          dv.cantidad,
          dv.subtotal
        FROM ventas v
        JOIN clientes c ON c.id = v.cliente_id
        JOIN empleados e ON e.id = v.empleado_id
        JOIN detalle_ventas dv ON dv.venta_id = v.id
        JOIN productos p ON p.id = dv.producto_id
        ORDER BY v.fecha DESC
      `;

      res.json(reporte);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
