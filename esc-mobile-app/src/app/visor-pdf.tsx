import { useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { AppText } from '../components/app-text';
import { BackHeader } from '../components/back-header';
import { Button } from '../components/button';
import { EstadoMensaje } from '../components/estado-mensaje';
import { obtenerContenidosPorId } from '../lib/oraciones-hoy';
import { htmlDelVisor, urlDelPdf } from '../lib/pdf';
import { useCarga } from '../lib/use-carga';
import { colors, fonts } from '../theme';

const NO_DISPONIBLE = 'Este documento no está disponible en este momento. Intenta más tarde.';

async function cargarPdf(contenidoId: number | null) {
  if (!contenidoId) return null;
  const [contenido] = await obtenerContenidosPorId([contenidoId]);
  if (!contenido?.pdf_path) return null;
  const url = await urlDelPdf(contenido.pdf_path);
  if (!url) return null;
  return { nombre: contenido.nombre, url };
}

export default function VisorPdfScreen() {
  const { contenido } = useLocalSearchParams<{ contenido?: string }>();
  const numero = Number(contenido);
  const contenidoId = Number.isInteger(numero) && numero > 0 ? numero : null;
  const carga = useCarga(useCallback(() => cargarPdf(contenidoId), [contenidoId]));
  const [mostrando, setMostrando] = useState(false);
  const [fallo, setFallo] = useState(false);
  const [paginas, setPaginas] = useState<number | null>(null);

  const recibir = (evento: WebViewMessageEvent) => {
    try {
      const mensaje = JSON.parse(evento.nativeEvent.data) as { tipo: string; paginas?: number };
      if (mensaje.tipo === 'listo') {
        setMostrando(true);
        setPaginas(mensaje.paginas ?? null);
      } else if (mensaje.tipo === 'error') {
        setFallo(true);
      }
    } catch {
      setFallo(true);
    }
  };

  const reintentar = () => {
    setFallo(false);
    setMostrando(false);
    carga.reintentar();
  };

  const sinDocumento = carga.estado === 'listo' && !carga.datos;
  const conError = carga.estado === 'error' || sinDocumento || fallo;

  return (
    <SafeAreaView style={styles.pantalla} edges={['top', 'left', 'right', 'bottom']}>
      <BackHeader />
      <View style={styles.titulo}>
        <AppText variant="eyebrow">Guía de oración</AppText>
        <AppText style={styles.nombre} numberOfLines={2}>
          {carga.datos?.nombre ?? 'Documento'}
        </AppText>
        {paginas ? (
          <AppText variant="caption">
            {paginas === 1 ? '1 página' : `${paginas} páginas`} · pellizca para ampliar
          </AppText>
        ) : null}
      </View>

      {conError ? (
        <EstadoMensaje
          tono="error"
          icono="document-text-outline"
          titulo="No pudimos abrir el PDF"
          mensaje={NO_DISPONIBLE}
        >
          {sinDocumento ? null : <Button title="Reintentar" onPress={reintentar} />}
        </EstadoMensaje>
      ) : (
        <View style={styles.visor}>
          {carga.datos ? (
            <WebView
              originWhitelist={['*']}
              source={{ html: htmlDelVisor(carga.datos.url) }}
              onMessage={recibir}
              onError={() => setFallo(true)}
              javaScriptEnabled
              setBuiltInZoomControls
              setDisplayZoomControls={false}
              allowsLinkPreview={false}
              style={styles.webview}
            />
          ) : null}
          {mostrando ? null : (
            <View style={styles.cargando}>
              <ActivityIndicator color={colors.primary} />
              <AppText variant="caption">Abriendo el documento…</AppText>
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  titulo: {
    gap: 4,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  nombre: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 28,
    color: colors.text,
  },
  visor: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  webview: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  cargando: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.surfaceMuted,
  },
});
