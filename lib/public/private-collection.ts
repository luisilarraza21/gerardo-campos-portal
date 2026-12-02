/**
 * "Colección de Objetos de Diseño Privados" — obras intervenidas por Gerardo
 * que ya tienen dueño (pedido de Rafael Prato, 2026-11-10).
 *
 * Se respalda en una colección normal de la base (slug fijo) para que el
 * equipo cargue las obras desde /admin/works eligiendo esa colección. La ruta
 * propia (`/objetos-privados`) existe para mostrarla SIN precio, SIN carrito
 * y SIN invitación a comprar: son piezas ya adquiridas.
 */
export const PRIVATE_COLLECTION_SLUG = "objetos-de-diseno-privados";
export const PRIVATE_COLLECTION_ROUTE = "objetos-privados";
