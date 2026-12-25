import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { cores } from './tema';

const LISTRAS = [0, 1, 2, 3, 4];
const LARGURA_DA_LISTRA = 14.4;

/** O mesmo desenho do ícone do app, em `assets/images`. */
export function LogoBanca({ tamanho }: { tamanho: number }) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="8 13 84 77">
      <Rect x={19} y={44} width={4} height={42} fill={cores.texto} />
      <Rect x={77} y={44} width={4} height={42} fill={cores.texto} />
      <Circle cx={36} cy={61} r={6} fill={cores.alerta} />
      <Circle cx={50} cy={61} r={6} fill={cores.atencao} />
      <Circle cx={64} cy={61} r={6} fill={cores.primaria} />
      <Rect x={14} y={64} width={72} height={18} rx={3} fill={cores.destaque} />
      {LISTRAS.map((listra) => (
        <Path
          key={listra}
          fill={listra % 2 === 0 ? cores.primaria : cores.superficie}
          d={`M${14 + LARGURA_DA_LISTRA * listra} 22h14.4v22a7.2 7.2 0 0 1-14.4 0z`}
        />
      ))}
      <Rect x={12} y={17} width={76} height={8} rx={3} fill={cores.primaria} />
    </Svg>
  );
}
