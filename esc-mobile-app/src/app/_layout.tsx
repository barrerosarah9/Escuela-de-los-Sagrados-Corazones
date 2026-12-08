import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';
import { Newsreader_500Medium } from '@expo-google-fonts/newsreader';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { FranjaSuperior } from '../components/franja-bandera';
import { useNavegacionDesdeAvisos } from '../lib/navegacion-avisos';
import { activarNotificaciones } from '../lib/notificaciones';
import { SessionProvider, useSession } from '../lib/session';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    Newsreader_500Medium,
  });

  return (
    <SessionProvider>
      <RootNavigator fontsReady={loaded || Boolean(error)} />
      <FranjaSuperior />
      <StatusBar style="dark" />
    </SessionProvider>
  );
}

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const { session, isLoading } = useSession();
  const ready = fontsReady && !isLoading;
  const usuarioId = session?.user.id;

  useNavegacionDesdeAvisos(ready, Boolean(session));

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync();
    }
  }, [ready]);

  useEffect(() => {
    if (!usuarioId) {
      return;
    }
    return activarNotificaciones();
  }, [usuarioId]);

  if (!ready) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={Boolean(session)} redirectTo="/bienvenida">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="configuracion" />
        <Stack.Screen name="editar-perfil" />
        <Stack.Screen name="publicacion/[id]" />
        <Stack.Screen name="seccion/[clave]" />
        <Stack.Screen name="mes/[dia]" />
        <Stack.Screen name="detalle-oracion" />
        <Stack.Screen name="visor-pdf" />
        <Stack.Screen name="donar/index" />
        <Stack.Screen name="donar/resultado" options={{ gestureEnabled: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!session} redirectTo="/">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
