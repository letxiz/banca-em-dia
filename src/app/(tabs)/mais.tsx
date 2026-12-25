import { router } from 'expo-router';

import { Botao } from '@/ui/botao';
import { TelaEmConstrucao } from '@/ui/tela-em-construcao';

export default function TelaMais() {
  return (
    <TelaEmConstrucao titulo="Mais">
      <Botao texto="Histórico de alterações" onPress={() => router.navigate('/historico')} />
    </TelaEmConstrucao>
  );
}
