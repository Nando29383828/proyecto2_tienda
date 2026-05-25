INSERT INTO proveedores (nombre, telefono, correo)
VALUES 
('Distribuidora Central', '5555-1111', 'central@proveedor.com'),
('Mayorista Guatemala', '5555-2222', 'mayorista@proveedor.com')
ON CONFLICT DO NOTHING;

INSERT INTO empleados (nombre, puesto)
VALUES
('Administrador General', 'Administrador'),
('Gerente de Tienda', 'Gerente'),
('Vendedor Uno', 'Vendedor'),
('Encargado Inventario', 'Inventario'),
('Analista Reportes', 'Reportes');

INSERT INTO usuarios (username, password, rol, empleado_id)
VALUES
('admin', '1234', 'admin', 1),
('gerente', '1234', 'gerente', 2),
('vendedor', '1234', 'vendedor', 3),
('inventario', '1234', 'inventario', 4),
('reportes', '1234', 'reportes', 5)
ON CONFLICT (username) DO NOTHING;
