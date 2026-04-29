import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:3000';

function App() {
  const [productos, setProductos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [reporte, setReporte] = useState([]);

  const [vistaVentas, setVistaVentas] = useState([]);
  const [productosSobrePromedio, setProductosSobrePromedio] = useState([]);
  const [clientesConCompras, setClientesConCompras] = useState([]);
  const [topProductosCte, setTopProductosCte] = useState([]);

  const [mensaje, setMensaje] = useState('');

  const [productoForm, setProductoForm] = useState({
    nombre: '',
    precio: '',
    stock: '',
    categoria_id: '1'
  });

  const [clienteForm, setClienteForm] = useState({
    nombre: '',
    correo: '',
    telefono: ''
  });

  const [ventaForm, setVentaForm] = useState({
    cliente_id: '1',
    empleado_id: '1',
    producto_id: '1',
    cantidad: '1'
  });

  const cargarDatos = async () => {
    try {
      const productosRes = await axios.get(`${API_URL}/productos`);
      const clientesRes = await axios.get(`${API_URL}/clientes`);
      const ventasRes = await axios.get(`${API_URL}/ventas`);
      const reporteRes = await axios.get(`${API_URL}/reportes/productos-por-categoria`);

      const vistaVentasRes = await axios.get(`${API_URL}/reportes/vista-ventas`);
      const productosSobrePromedioRes = await axios.get(`${API_URL}/reportes/productos-sobre-promedio`);
      const clientesConComprasRes = await axios.get(`${API_URL}/reportes/clientes-con-compras`);
      const topProductosCteRes = await axios.get(`${API_URL}/reportes/top-productos-cte`);

      setProductos(productosRes.data);
      setClientes(clientesRes.data);
      setVentas(ventasRes.data);
      setReporte(reporteRes.data);

      setVistaVentas(vistaVentasRes.data);
      setProductosSobrePromedio(productosSobrePromedioRes.data);
      setClientesConCompras(clientesConComprasRes.data);
      setTopProductosCte(topProductosCteRes.data);

      setMensaje('');
    } catch (error) {
      setMensaje('Error al cargar datos desde el backend');
    }
  };

  const exportarReporteCSV = () => {
    const encabezados = [
      'Categoria',
      'Cantidad de productos',
      'Stock total',
      'Precio promedio'
    ];

    const filas = reporte.map((r) => [
      r.categoria,
      r.cantidad_productos,
      r.stock_total,
      Number(r.precio_promedio).toFixed(2)
    ]);

    const contenidoCSV = [
      encabezados.join(','),
      ...filas.map((fila) => fila.join(','))
    ].join('\n');

    const blob = new Blob([contenidoCSV], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.setAttribute('download', 'reporte_productos_por_categoria.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setMensaje('Reporte exportado a CSV correctamente');
  };

  const crearProducto = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API_URL}/productos`, {
        nombre: productoForm.nombre,
        precio: Number(productoForm.precio),
        stock: Number(productoForm.stock),
        categoria_id: Number(productoForm.categoria_id)
      });

      setProductoForm({
        nombre: '',
        precio: '',
        stock: '',
        categoria_id: '1'
      });

      setMensaje('Producto creado correctamente');
      cargarDatos();
    } catch (error) {
      setMensaje('Error al crear producto');
    }
  };

  const eliminarProducto = async (id) => {
    try {
      await axios.delete(`${API_URL}/productos/${id}`);
      setMensaje('Producto eliminado correctamente');
      cargarDatos();
    } catch (error) {
      setMensaje('Error al eliminar producto. Puede tener ventas asociadas.');
    }
  };

  const crearCliente = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API_URL}/clientes`, {
        nombre: clienteForm.nombre,
        correo: clienteForm.correo,
        telefono: clienteForm.telefono
      });

      setClienteForm({
        nombre: '',
        correo: '',
        telefono: ''
      });

      setMensaje('Cliente creado correctamente');
      cargarDatos();
    } catch (error) {
      setMensaje('Error al crear cliente');
    }
  };

  const eliminarCliente = async (id) => {
    try {
      await axios.delete(`${API_URL}/clientes/${id}`);
      setMensaje('Cliente eliminado correctamente');
      cargarDatos();
    } catch (error) {
      setMensaje('Error al eliminar cliente. Puede tener ventas asociadas.');
    }
  };

  const registrarVenta = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API_URL}/ventas`, {
        cliente_id: Number(ventaForm.cliente_id),
        empleado_id: Number(ventaForm.empleado_id),
        productos: [
          {
            producto_id: Number(ventaForm.producto_id),
            cantidad: Number(ventaForm.cantidad)
          }
        ]
      });

      setVentaForm({
        cliente_id: '1',
        empleado_id: '1',
        producto_id: '1',
        cantidad: '1'
      });

      setMensaje('Venta registrada correctamente. El stock fue actualizado.');
      cargarDatos();
    } catch (error) {
      const detalle = error.response?.data?.detalle || '';
      setMensaje(`Error al registrar venta. ${detalle}`);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  return (
    <div className="contenedor">
      <h1>Proyecto 2 - Tienda</h1>
      <p>Aplicación web conectada a PostgreSQL mediante backend Express.</p>

      {mensaje && <div className="mensaje">{mensaje}</div>}

      <section>
        <h2>Crear producto</h2>

        <form onSubmit={crearProducto} className="formulario">
          <input
            type="text"
            placeholder="Nombre del producto"
            value={productoForm.nombre}
            onChange={(e) =>
              setProductoForm({ ...productoForm, nombre: e.target.value })
            }
            required
          />

          <input
            type="number"
            step="0.01"
            placeholder="Precio"
            value={productoForm.precio}
            onChange={(e) =>
              setProductoForm({ ...productoForm, precio: e.target.value })
            }
            required
          />

          <input
            type="number"
            placeholder="Stock"
            value={productoForm.stock}
            onChange={(e) =>
              setProductoForm({ ...productoForm, stock: e.target.value })
            }
            required
          />

          <select
            value={productoForm.categoria_id}
            onChange={(e) =>
              setProductoForm({ ...productoForm, categoria_id: e.target.value })
            }
          >
            <option value="1">Bebidas</option>
            <option value="2">Snacks</option>
            <option value="3">Limpieza</option>
            <option value="4">Tecnología</option>
            <option value="5">Papelería</option>
          </select>

          <button type="submit">Guardar producto</button>
        </form>
      </section>

      <section>
        <h2>Productos</h2>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acción</th>
            </tr>
          </thead>

          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>{p.categoria}</td>
                <td>Q{p.precio}</td>
                <td>{p.stock}</td>
                <td>
                  <button
                    className="boton-eliminar"
                    onClick={() => eliminarProducto(p.id)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Crear cliente</h2>

        <form onSubmit={crearCliente} className="formulario-clientes">
          <input
            type="text"
            placeholder="Nombre del cliente"
            value={clienteForm.nombre}
            onChange={(e) =>
              setClienteForm({ ...clienteForm, nombre: e.target.value })
            }
            required
          />

          <input
            type="email"
            placeholder="Correo"
            value={clienteForm.correo}
            onChange={(e) =>
              setClienteForm({ ...clienteForm, correo: e.target.value })
            }
          />

          <input
            type="text"
            placeholder="Teléfono"
            value={clienteForm.telefono}
            onChange={(e) =>
              setClienteForm({ ...clienteForm, telefono: e.target.value })
            }
          />

          <button type="submit">Guardar cliente</button>
        </form>
      </section>

      <section>
        <h2>Clientes</h2>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>Acción</th>
            </tr>
          </thead>

          <tbody>
            {clientes.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.nombre}</td>
                <td>{c.correo}</td>
                <td>{c.telefono}</td>
                <td>
                  <button
                    className="boton-eliminar"
                    onClick={() => eliminarCliente(c.id)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Registrar venta</h2>

        <form onSubmit={registrarVenta} className="formulario-venta">
          <select
            value={ventaForm.cliente_id}
            onChange={(e) =>
              setVentaForm({ ...ventaForm, cliente_id: e.target.value })
            }
          >
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>

          <select
            value={ventaForm.empleado_id}
            onChange={(e) =>
              setVentaForm({ ...ventaForm, empleado_id: e.target.value })
            }
          >
            <option value="1">Sofía Herrera</option>
            <option value="2">Mario Castillo</option>
            <option value="3">Lucía Torres</option>
            <option value="4">Pedro Morales</option>
            <option value="5">Daniela Ruiz</option>
          </select>

          <select
            value={ventaForm.producto_id}
            onChange={(e) =>
              setVentaForm({ ...ventaForm, producto_id: e.target.value })
            }
          >
            {productos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} - stock: {p.stock}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="1"
            placeholder="Cantidad"
            value={ventaForm.cantidad}
            onChange={(e) =>
              setVentaForm({ ...ventaForm, cantidad: e.target.value })
            }
            required
          />

          <button type="submit">Registrar venta</button>
        </form>
      </section>

      <section>
        <h2>Ventas</h2>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Empleado</th>
              <th>Total</th>
              <th>Fecha</th>
            </tr>
          </thead>

          <tbody>
            {ventas.map((v) => (
              <tr key={v.id}>
                <td>{v.id}</td>
                <td>{v.cliente}</td>
                <td>{v.empleado}</td>
                <td>Q{v.total}</td>
                <td>{new Date(v.fecha).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Reporte: productos por categoría</h2>
        <p>Consulta con JOIN, GROUP BY y funciones de agregación.</p>

        <table>
          <thead>
            <tr>
              <th>Categoría</th>
              <th>Cantidad de productos</th>
              <th>Stock total</th>
              <th>Precio promedio</th>
            </tr>
          </thead>

          <tbody>
            {reporte.map((r) => (
              <tr key={r.categoria}>
                <td>{r.categoria}</td>
                <td>{r.cantidad_productos}</td>
                <td>{r.stock_total}</td>
                <td>Q{Number(r.precio_promedio).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <button onClick={exportarReporteCSV}>
          Exportar reporte a CSV
        </button>
      </section>

      <section>
        <h2>Vista de ventas</h2>
        <p>Reporte generado desde una VIEW usada por el backend.</p>

        <table>
          <thead>
            <tr>
              <th>ID venta</th>
              <th>Cliente</th>
              <th>Empleado</th>
              <th>Total</th>
              <th>Fecha</th>
            </tr>
          </thead>

          <tbody>
            {vistaVentas.map((v) => (
              <tr key={v.venta_id}>
                <td>{v.venta_id}</td>
                <td>{v.cliente}</td>
                <td>{v.empleado}</td>
                <td>Q{v.total}</td>
                <td>{new Date(v.fecha).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Productos sobre el precio promedio</h2>
        <p>Consulta con subquery.</p>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Producto</th>
              <th>Precio</th>
              <th>Stock</th>
            </tr>
          </thead>

          <tbody>
            {productosSobrePromedio.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>Q{p.precio}</td>
                <td>{p.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Clientes con compras</h2>
        <p>Consulta con subquery IN.</p>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Correo</th>
              <th>Teléfono</th>
            </tr>
          </thead>

          <tbody>
            {clientesConCompras.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.nombre}</td>
                <td>{c.correo}</td>
                <td>{c.telefono}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Top productos vendidos</h2>
        <p>Consulta usando CTE con WITH.</p>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Producto</th>
              <th>Unidades vendidas</th>
              <th>Total vendido</th>
            </tr>
          </thead>

          <tbody>
            {topProductosCte.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>{p.unidades_vendidas}</td>
                <td>Q{p.total_vendido}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <button onClick={cargarDatos}>Actualizar datos</button>
    </div>
  );
}

export default App;
