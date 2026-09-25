-- =============================================================================
-- Elysium — 20. El total de una línea de venta, al centavo
--
-- Una línea se puede cargar por su total ("los tres a $1000") además de por
-- unidad. La base sigue guardando el importe unitario —es lo que se congela y
-- lo que se compara contra la lista—, así que la app lo guarda como total ÷
-- cantidad. Pero 1000 ÷ 3 no da exacto, y cantidad × unitario volvía como
-- 999,9999…: una deuda que nunca termina de cancelarse con un pago de $1000.
--
-- Se redondea el total al centavo, que es la unidad en la que se cobra. Afecta
-- también a las entregas para reventa, cuyo costo congelado suele traer
-- decimales de más; al momento de esta migración no había ninguna línea con
-- más de dos decimales, así que ninguna deuda existente cambia.
-- =============================================================================
alter table venta_lineas
  alter column importe_total set expression as (round(cantidad * importe_unitario, 2));
