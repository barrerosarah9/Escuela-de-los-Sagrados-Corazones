export const FRECUENCIAS = ['unica', 'mensual'] as const;

export type Frecuencia = (typeof FRECUENCIAS)[number];

export const FRECUENCIA_POR_DEFECTO: Frecuencia = 'unica';

export const TITULOS_FRECUENCIA: Record<Frecuencia, string> = {
  unica: 'Única',
  mensual: 'Mensual',
};

export function esFrecuencia(valor: unknown): valor is Frecuencia {
  return typeof valor === 'string' && (FRECUENCIAS as readonly string[]).includes(valor);
}

export function sufijoFrecuencia(frecuencia: Frecuencia): string {
  return frecuencia === 'mensual' ? ' al mes' : '';
}
