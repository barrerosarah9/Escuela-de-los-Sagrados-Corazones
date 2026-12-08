export const MONTO_MINIMO_PESOS = 1500;
export const MONTO_MAXIMO_PESOS = 10000000;
export const MONTOS_SUGERIDOS = [10000, 25000, 50000] as const;

const LONGITUD_MAXIMA = 8;

export type ErrorMonto = 'vacio' | 'minimo' | 'maximo';

export function formatearPesos(pesos: number): string {
  const digitos = Math.trunc(Math.abs(pesos)).toString();
  return `$${digitos.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function limpiarMonto(texto: string): string {
  return texto.replace(/\D/g, '').replace(/^0+/, '').slice(0, LONGITUD_MAXIMA);
}

export function textoAMonto(texto: string): number {
  const digitos = limpiarMonto(texto);
  return digitos ? Number(digitos) : 0;
}

export function formatearEntrada(texto: string): string {
  const digitos = limpiarMonto(texto);
  return digitos ? formatearPesos(Number(digitos)).slice(1) : '';
}

export function validarMonto(pesos: number): ErrorMonto | null {
  if (!pesos) return 'vacio';
  if (pesos < MONTO_MINIMO_PESOS) return 'minimo';
  if (pesos > MONTO_MAXIMO_PESOS) return 'maximo';
  return null;
}

export const MENSAJES_ERROR_MONTO: Record<ErrorMonto, string> = {
  vacio: 'Elige o escribe el monto de tu donación.',
  minimo: `El monto mínimo permitido es ${formatearPesos(MONTO_MINIMO_PESOS)} COP.`,
  maximo: `El monto máximo por donación es ${formatearPesos(MONTO_MAXIMO_PESOS)} COP.`,
};

export function pesosACentavos(pesos: number): number {
  return Math.round(pesos) * 100;
}
