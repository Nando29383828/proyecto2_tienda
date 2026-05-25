CREATE OR REPLACE PROCEDURE sp_crear_producto(
    IN p_nombre VARCHAR,
    IN p_precio NUMERIC,
    IN p_stock INT,
    IN p_categoria_id INT,
    IN p_proveedor_id INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO productos(nombre, precio, stock, categoria_id, proveedor_id)
    VALUES (p_nombre, p_precio, p_stock, p_categoria_id, p_proveedor_id);
END;
$$;

CREATE OR REPLACE PROCEDURE sp_actualizar_stock(
    IN p_producto_id INT,
    IN p_cantidad INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE productos
    SET stock = stock + p_cantidad
    WHERE id = p_producto_id;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_registrar_cliente(
    IN p_nombre VARCHAR,
    IN p_correo VARCHAR,
    IN p_telefono VARCHAR
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO clientes(nombre, correo, telefono)
    VALUES (p_nombre, p_correo, p_telefono);
END;
$$;

CREATE OR REPLACE PROCEDURE sp_eliminar_producto(
    IN p_producto_id INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM productos
    WHERE id = p_producto_id;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_registrar_venta(
    IN p_cliente_id INT,
    IN p_empleado_id INT,
    IN p_producto_id INT,
    IN p_cantidad INT,
    OUT p_venta_id INT,
    OUT p_mensaje TEXT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_precio NUMERIC(10,2);
    v_stock INT;
    v_subtotal NUMERIC(10,2);
BEGIN
    SELECT precio, stock
    INTO v_precio, v_stock
    FROM productos
    WHERE id = p_producto_id;

    IF v_precio IS NULL THEN
        RAISE EXCEPTION 'Producto no existe';
    END IF;

    IF v_stock < p_cantidad THEN
        RAISE EXCEPTION 'Stock insuficiente';
    END IF;

    v_subtotal := v_precio * p_cantidad;

    INSERT INTO ventas(cliente_id, empleado_id, total)
    VALUES (p_cliente_id, p_empleado_id, v_subtotal)
    RETURNING id INTO p_venta_id;

    INSERT INTO detalle_ventas(venta_id, producto_id, cantidad, subtotal)
    VALUES (p_venta_id, p_producto_id, p_cantidad, v_subtotal);

    UPDATE productos
    SET stock = stock - p_cantidad
    WHERE id = p_producto_id;

    p_mensaje := 'Venta registrada correctamente';

EXCEPTION
    WHEN OTHERS THEN
        p_venta_id := NULL;
        p_mensaje := 'Error en venta: ' || SQLERRM;
END;
$$;
