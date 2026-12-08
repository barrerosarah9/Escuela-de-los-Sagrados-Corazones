export type DatosFirma = {
  referencia: string;
  montoCentavos: number;
  moneda: string;
  expiracion?: string;
  secreto: string;
};

export async function sha256Hex(texto: string): Promise<string> {
  const bytes = new TextEncoder().encode(texto);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function firmaIntegridad(datos: DatosFirma): Promise<string> {
  const cadena = `${datos.referencia}${datos.montoCentavos}${datos.moneda}${datos.expiracion ?? ''}${datos.secreto}`;
  return sha256Hex(cadena);
}
