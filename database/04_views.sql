CREATE VIEW vista_resumen_ventas AS
SELECT
    v.id AS venta_id,
    v.fecha,
    c.nombre AS cliente,
    e.nombre AS empleado,
    v.total
FROM ventas v
JOIN clientes c ON v.cliente_id = c.id
JOIN empleados e ON v.empleado_id = e.id;
