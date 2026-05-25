DROP ROLE IF EXISTS rol_admin;
DROP ROLE IF EXISTS rol_gerente;
DROP ROLE IF EXISTS rol_vendedor;
DROP ROLE IF EXISTS rol_inventario;
DROP ROLE IF EXISTS rol_reportes;

CREATE ROLE rol_admin;
CREATE ROLE rol_gerente;
CREATE ROLE rol_vendedor;
CREATE ROLE rol_inventario;
CREATE ROLE rol_reportes;

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO rol_admin;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO rol_admin;

GRANT SELECT ON ALL TABLES IN SCHEMA public TO rol_gerente;
GRANT INSERT, UPDATE ON productos, categorias, proveedores TO rol_gerente;
GRANT INSERT, UPDATE ON empleados TO rol_gerente;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO rol_gerente;

GRANT SELECT ON productos, categorias, clientes TO rol_vendedor;
GRANT INSERT ON ventas, detalle_ventas, clientes TO rol_vendedor;
GRANT UPDATE ON productos TO rol_vendedor;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO rol_vendedor;

GRANT SELECT, INSERT, UPDATE ON productos, categorias, proveedores TO rol_inventario;
GRANT SELECT ON ventas, detalle_ventas TO rol_inventario;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO rol_inventario;

GRANT SELECT ON ventas, detalle_ventas, productos, categorias, clientes, empleados, proveedores TO rol_reportes;

GRANT rol_admin TO proy3;
GRANT rol_gerente TO proy3;
GRANT rol_vendedor TO proy3;
GRANT rol_inventario TO proy3;
GRANT rol_reportes TO proy3;
