const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

app.get('/', (req, res) => {
  res.send('Backend funcionando');
});

// =============================
// PRODUCTOS
// =============================

app.get('/productos', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        p.id,
        p.nombre,
        p.precio,
        p.stock,
        p.categoria_id,
        c.nombre AS categoria
      FROM productos p
      JOIN categorias c ON p.categoria_id = c.id
      ORDER BY p.id;
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

app.post('/productos', async (req, res) => {
  try {
    const { nombre, precio, stock, categoria_id } = req.body;

    const result = await pool.query(
      `INSERT INTO productos (nombre, precio, stock, categoria_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [nombre, precio, stock, categoria_id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear producto' });
  }
});

app.put('/productos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, precio, stock, categoria_id } = req.body;

    const result = await pool.query(
      `UPDATE productos
       SET nombre = $1,
           precio = $2,
           stock = $3,
           categoria_id = $4
       WHERE id = $5
       RETURNING *`,
      [nombre, precio, stock, categoria_id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar producto' });
  }
});

app.delete('/productos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM productos
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json({
      mensaje: 'Producto eliminado correctamente',
      producto: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al eliminar producto' });
  }
});

// =============================
// CLIENTES
// =============================

app.get('/clientes', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, nombre, correo, telefono
      FROM clientes
      ORDER BY id;
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener clientes' });
  }
});

app.post('/clientes', async (req, res) => {
  try {
    const { nombre, correo, telefono } = req.body;

    const result = await pool.query(
      `INSERT INTO clientes (nombre, correo, telefono)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [nombre, correo, telefono]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear cliente' });
  }
});

app.put('/clientes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, correo, telefono } = req.body;

    const result = await pool.query(
      `UPDATE clientes
       SET nombre = $1,
           correo = $2,
           telefono = $3
       WHERE id = $4
       RETURNING *`,
      [nombre, correo, telefono, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar cliente' });
  }
});

app.delete('/clientes/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM clientes
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    res.json({
      mensaje: 'Cliente eliminado correctamente',
      cliente: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al eliminar cliente' });
  }
});

// =============================
// VENTAS
// =============================

app.get('/ventas', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        v.id,
        v.fecha,
        v.total,
        c.nombre AS cliente,
        e.nombre AS empleado
      FROM ventas v
      JOIN clientes c ON v.cliente_id = c.id
      JOIN empleados e ON v.empleado_id = e.id
      ORDER BY v.id;
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener ventas' });
  }
});

app.post('/ventas', async (req, res) => {
  const client = await pool.connect();

  try {
    const { cliente_id, empleado_id, productos } = req.body;

    await client.query('BEGIN');

    let total = 0;

    for (const item of productos) {
      const productoResult = await client.query(
        `SELECT id, nombre, precio, stock
         FROM productos
         WHERE id = $1`,
        [item.producto_id]
      );

      if (productoResult.rows.length === 0) {
        throw new Error(`Producto con id ${item.producto_id} no existe`);
      }

      const producto = productoResult.rows[0];

      if (producto.stock < item.cantidad) {
        throw new Error(`Stock insuficiente para ${producto.nombre}`);
      }

      total += Number(producto.precio) * Number(item.cantidad);
    }

    const ventaResult = await client.query(
      `INSERT INTO ventas (cliente_id, empleado_id, total)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [cliente_id, empleado_id, total]
    );

    const venta = ventaResult.rows[0];

    for (const item of productos) {
      const productoResult = await client.query(
        `SELECT precio
         FROM productos
         WHERE id = $1`,
        [item.producto_id]
      );

      const precio = Number(productoResult.rows[0].precio);
      const subtotal = precio * Number(item.cantidad);

      await client.query(
        `INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, subtotal)
         VALUES ($1, $2, $3, $4)`,
        [venta.id, item.producto_id, item.cantidad, subtotal]
      );

      await client.query(
        `UPDATE productos
         SET stock = stock - $1
         WHERE id = $2`,
        [item.cantidad, item.producto_id]
      );
    }

    await client.query('COMMIT');

    res.json({
      mensaje: 'Venta registrada correctamente',
      venta
    });
  } catch (error) {
    await client.query('ROLLBACK');

    console.error(error);
    res.status(400).json({
      error: 'Error al registrar venta',
      detalle: error.message
    });
  } finally {
    client.release();
  }
});

// =============================
// REPORTES SQL
// =============================

// JOIN + GROUP BY + agregaciones
app.get('/reportes/productos-por-categoria', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.nombre AS categoria,
        COUNT(p.id) AS cantidad_productos,
        SUM(p.stock) AS stock_total,
        AVG(p.precio) AS precio_promedio
      FROM categorias c
      JOIN productos p ON p.categoria_id = c.id
      GROUP BY c.nombre
      ORDER BY c.nombre;
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al generar reporte de productos por categoría' });
  }
});

// VIEW usada por backend
app.get('/reportes/vista-ventas', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT venta_id, fecha, cliente, empleado, total
      FROM vista_resumen_ventas
      ORDER BY venta_id;
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al consultar la vista de ventas' });
  }
});

// Subquery 1: productos con precio mayor al promedio
app.get('/reportes/productos-sobre-promedio', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, nombre, precio, stock
      FROM productos
      WHERE precio > (
        SELECT AVG(precio)
        FROM productos
      )
      ORDER BY precio DESC;
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al consultar productos sobre promedio' });
  }
});

// Subquery 2: clientes que han comprado
app.get('/reportes/clientes-con-compras', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, nombre, correo, telefono
      FROM clientes
      WHERE id IN (
        SELECT cliente_id
        FROM ventas
      )
      ORDER BY id;
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al consultar clientes con compras' });
  }
});

// CTE: productos más vendidos
app.get('/reportes/top-productos-cte', async (req, res) => {
  try {
    const result = await pool.query(`
      WITH ventas_por_producto AS (
        SELECT
          p.id,
          p.nombre,
          SUM(dv.cantidad) AS unidades_vendidas,
          SUM(dv.subtotal) AS total_vendido
        FROM productos p
        JOIN detalle_ventas dv ON p.id = dv.producto_id
        GROUP BY p.id, p.nombre
      )
      SELECT *
      FROM ventas_por_producto
      ORDER BY unidades_vendidas DESC;
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al consultar top productos con CTE' });
  }
});

// =============================
// SERVIDOR
// =============================

app.listen(3000, () => {
  console.log('Servidor backend corriendo en puerto 3000');
});
