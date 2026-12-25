import { CircleAlert } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import type { LimiteDoMei } from '@/data/painel';
import type { StatusLimite } from '@/domain/mei';
import { MESES } from '@/utils/datas';
import { formatarReais } from '@/utils/dinheiro';

import { Cartao } from './cartao';
import { cores, fontes, tamanhos } from './tema';

const CORES: Record<StatusLimite, string> = {
  ok: cores.primaria,
  atencao: cores.atencao,
  tolerancia: cores.alerta,
  acima20: cores.alerta,
};

const AVISOS: Record<StatusLimite, string | null> = {
  ok: null,
  atencao: 'Está chegando perto do limite.',
  tolerancia: 'Passou do limite. Procure um contador.',
  acima20: 'Passou muito do limite. Procure um contador o quanto antes.',
};

export function CartaoLimite({ limite, ano }: { limite: LimiteDoMei; ano: number }) {
  const { limiteCent, faturadoCent, situacao, passaEm, anoDaRegra } = limite;
  // Para baixo: 100% só pode aparecer quando o limite foi mesmo atingido.
  const usado = Math.floor((faturadoCent * 100) / limiteCent);
  const falta = limiteCent - faturadoCent;
  // Um aviso só: saber o mês em que passa é mais útil que "está perto".
  const aviso = passaEm
    ? `Neste ritmo, você passa do limite em ${MESES[Number(passaEm.slice(5, 7)) - 1]}.`
    : AVISOS[situacao];
  const corDoAviso = situacao === 'ok' ? cores.atencao : CORES[situacao];

  return (
    <Cartao titulo="Limite do MEI no ano">
      <Text style={styles.numero}>
        {falta >= 0 ? `Faltam ${formatarReais(falta)}` : `Passou ${formatarReais(-falta)}`}
      </Text>
      <View style={styles.trilho}>
        <View
          style={[
            styles.barra,
            { width: `${Math.min(usado, 100)}%`, backgroundColor: CORES[situacao] },
          ]}
        />
      </View>
      <Text style={styles.texto}>
        Já usou {usado}% de {formatarReais(limiteCent)}
      </Text>
      {aviso && (
        <View style={styles.aviso}>
          <CircleAlert color={corDoAviso} size={22} />
          <Text style={styles.textoAviso}>{aviso}</Text>
        </View>
      )}
      {anoDaRegra !== ano && (
        <Text style={styles.texto}>Conta feita com o limite de {anoDaRegra}.</Text>
      )}
    </Cartao>
  );
}

const styles = StyleSheet.create({
  numero: {
    fontFamily: fontes.extraForte,
    fontSize: 26,
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  trilho: { height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: cores.trilho },
  barra: { height: 14 },
  texto: { fontFamily: fontes.normal, fontSize: tamanhos.texto, color: cores.textoSuave },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  textoAviso: {
    flex: 1,
    fontFamily: fontes.forte,
    fontSize: tamanhos.texto,
    color: cores.texto,
  },
});
