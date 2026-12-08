'use no memo';

import { FlexWidget, ImageWidget } from 'react-native-android-widget';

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

export function esWidgetEscuela(nombre: string): nombre is NombreWidgetEscuela {
  return nombre in IMAGENES_PREDETERMINADAS;
}

type Props = {
  nombre: NombreWidgetEscuela;
  ancho: number;
  alto: number;
};

export function WidgetEscuela({ nombre, ancho, alto }: Props) {
  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <ImageWidget
        image={IMAGENES_PREDETERMINADAS[nombre]}
        imageWidth={ancho}
        imageHeight={alto}
        radius={RADIO}
        resizeMode="contain"
      />
    </FlexWidget>
  );
}
