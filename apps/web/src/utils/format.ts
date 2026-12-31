/** "1 cursada", "3 cursadas". */
export const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

/** Año de una carrera: "2.º año". */
export const formatAnio = (anio: number): string => `${anio}.º año`;
