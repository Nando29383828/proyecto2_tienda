INSERT INTO productos
(nombre, descripcion, precio, stock, categoria_id, proveedor_id)
VALUES
('Coca Cola', 'Bebida gaseosa', 8.50, 100, 1, 1),
('Pepsi', 'Bebida gaseosa', 8.00, 80, 1, 2),
('Doritos', 'Snack de maíz', 12.00, 50, 2, 1),
('Tortrix', 'Snack guatemalteco', 5.00, 120, 2, 3),
('Cloro', 'Producto limpieza', 15.00, 40, 3, 4),
('Detergente', 'Limpieza ropa', 25.00, 30, 3, 5),
('Mouse', 'Mouse USB', 75.00, 20, 4, 2),
('Teclado', 'Teclado mecánico', 180.00, 15, 4, 2),
('Cuaderno', 'Cuaderno universitario', 10.00, 200, 5, 3),
('Lapicero', 'Lapicero azul', 3.00, 300, 5, 5);INSERT INTO ventas
(cliente_id, empleado_id, total)
VALUES
(1,1,25.50),
(2,2,40.00),
(3,1,90.00),
(4,3,15.00),
(5,2,120.00);INSERT INTO detalle_ventas
(venta_id, producto_id, cantidad, subtotal)
VALUES
(1,1,3,25.50),
(2,3,2,24.00),
(2,10,4,12.00),
(3,7,1,75.00),
(3,1,2,15.00),
(4,5,1,15.00),
(5,8,1,180.00);INSERT INTO categorias (nombre) VALUES
('Bebidas'),
('Snacks'),
('Limpieza'),
('Tecnología'),
('Papelería');

INSERT INTO proveedores (nombre, telefono, correo) VALUES
('Distribuidora Norte', '5551-1001', 'norte@proveedores.com'),
('Comercial Sur', '5551-1002', 'sur@proveedores.com'),
('Importadora Central', '5551-1003', 'central@proveedores.com'),
('Suministros Express', '5551-1004', 'express@proveedores.com'),
('Mayorista Guatemala', '5551-1005', 'mayorista@proveedores.com');

INSERT INTO clientes (nombre, correo, telefono) VALUES
('Carlos Méndez', 'carlos@email.com', '4000-1001'),
('Ana López', 'ana@email.com', '4000-1002'),
('Luis García', 'luis@email.com', '4000-1003'),
('María Pérez', 'maria@email.com', '4000-1004'),
('José Ramírez', 'jose@email.com', '4000-1005');

INSERT INTO empleados (nombre, puesto) VALUES
('Sofía Herrera', 'Cajera'),
('Mario Castillo', 'Vendedor'),
('Lucía Torres', 'Supervisora'),
('Pedro Morales', 'Cajero'),
('Daniela Ruiz', 'Vendedora');

INSERT INTO usuarios (correo, password) VALUES
('usuario1@tienda.com', '1234');
