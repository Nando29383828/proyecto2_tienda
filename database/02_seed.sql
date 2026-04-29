INSERT INTO categorias (nombre) VALUES
('Bebidas'),
('Snacks'),
('Limpieza'),
('Tecnología'),
('Papelería');

INSERT INTO productos (nombre, precio, stock, categoria_id) VALUES
('Coca Cola', 8.50, 100, 1),
('Doritos', 12.00, 50, 2),
('Agua Pura', 5.50, 80, 1),
('Tortrix', 4.00, 120, 2),
('Cloro', 15.00, 40, 3),
('Detergente', 25.00, 30, 3),
('Mouse USB', 75.00, 20, 4),
('Teclado', 180.00, 15, 4),
('Cuaderno', 10.00, 200, 5),
('Lapicero', 3.00, 300, 5);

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

INSERT INTO ventas (cliente_id, empleado_id, total) VALUES
(1, 1, 29.00),
(2, 2, 36.00);

INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, subtotal) VALUES
(1, 1, 2, 17.00),
(1, 3, 2, 11.00),
(2, 2, 3, 36.00);
