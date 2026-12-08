'use no memo';

import { FlexWidget, ImageWidget } from 'react-native-android-widget';

import type { ImagenWidget } from './imagen-del-dia';

export const WIDGETS_ESCUELA = {
  pequeno: 'EscuelaPequeno',
  mediano: 'EscuelaMediano',
} as const;

export type NombreWidgetEscuela = (typeof WIDGETS_ESCUELA)[keyof typeof WIDGETS_ESCUELA];

const IMAGENES_PREDETERMINADAS: Record<NombreWidgetEscuela, number> = {
  [WIDGETS_ESCUELA.pequeno]: require('../../assets/widget/pequeno.png'),
  [WIDGETS_ESCUELA.mediano]: require('../../assets/widget/mediano.png'),
};

const RADIO = 22;
const FONDO_IMAGEN_DEL_DIA = '#FBF7EE';

export function esWidgetEscuela(nombre: string): nombre is NombreWidgetEscuela {
  return nombre in IMAGENES_PREDETERMINADAS;
}

type Props = {
  nombre: NombreWidgetEscuela;
  ancho: number;
  alto: number;
  imagen?: ImagenWidget | null;
};

function tamanoContenido(ancho: number, alto: number, imagen: ImagenWidget) {
  const escala = Math.min(ancho / imagen.ancho, alto / imagen.alto);
  return {
    ancho: Math.max(1, Math.floor(imagen.ancho * escala)),
    alto: Math.max(1, Math.floor(imagen.alto * escala)),
  };
}

export function WidgetEscuela({ nombre, ancho, alto, imagen }: Props) {
  const tamano = imagen ? tamanoContenido(ancho, alto, imagen) : { ancho, alto };
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: RADIO,
        backgroundColor: imagen ? FONDO_IMAGEN_DEL_DIA : undefined,
      }}
    >
      <ImageWidget
        image={imagen?.uri ?? IMAGENES_PREDETERMINADAS[nombre]}
        imageWidth={tamano.ancho}
        imageHeight={tamano.alto}
        radius={RADIO}
        resizeMode="contain"
      />
    </FlexWidget>
  );
}
