import { colors } from '../theme';
import { supabase } from './supabase';

export const BUCKET_PDF = 'contenidos-pdf';

const DURACION_URL_S = 900;

export async function urlDelPdf(ruta: string) {
  const { data, error } = await supabase.storage
    .from(BUCKET_PDF)
    .createSignedUrl(ruta, DURACION_URL_S);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

export function htmlDelVisor(url: string) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=4, user-scalable=yes">
<style>
body{margin:0;background:${colors.surfaceMuted};font-family:sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#paginas{display:flex;flex-direction:column;align-items:center;gap:12px;padding:12px}
canvas{width:100%;height:auto;background:${colors.white};border-radius:6px;box-shadow:0 4px 16px ${colors.border}}
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
</head>
<body oncontextmenu="return false">
<div id="paginas"></div>
<script>
const avisar = (mensaje) => window.ReactNativeWebView.postMessage(JSON.stringify(mensaje));
(async () => {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const documento = await pdfjsLib.getDocument(${JSON.stringify(url)}).promise;
    const contenedor = document.getElementById('paginas');
    const ancho = document.body.clientWidth - 24;
    const densidad = window.devicePixelRatio || 2;
    for (let numero = 1; numero <= documento.numPages; numero++) {
      const pagina = await documento.getPage(numero);
      const base = pagina.getViewport({ scale: 1 });
      const vista = pagina.getViewport({ scale: (ancho / base.width) * densidad });
      const lienzo = document.createElement('canvas');
      lienzo.width = vista.width;
      lienzo.height = vista.height;
      contenedor.appendChild(lienzo);
      await pagina.render({ canvasContext: lienzo.getContext('2d'), viewport: vista }).promise;
      if (numero === 1) avisar({ tipo: 'listo', paginas: documento.numPages });
    }
  } catch (error) {
    avisar({ tipo: 'error', mensaje: String((error && error.message) || error) });
  }
})();
</script>
</body>
</html>`;
}
