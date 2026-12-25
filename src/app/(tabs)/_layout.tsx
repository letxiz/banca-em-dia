import { Redirect, Tabs } from 'expo-router';
import { ChartColumn, Menu, Store } from 'lucide-react-native';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePrimeiraVez } from '@/ui/primeira-vez';
import { cores, fontes } from '@/ui/tema';

const TAMANHO_NOME = 14;
const ALTURA_LINHA_NOME = 20;
// Ícone (28) + margens internas da aba (10) + folga (6).
const ALTURA_SEM_NOME = 44;

export default function LayoutAbas() {
  const { fontScale } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const { primeiraVez } = usePrimeiraVez();
  // A altura padrão (49) é fixa e corta o nome da aba quando a letra é maior.
  const alturaBarra = ALTURA_SEM_NOME + Math.ceil(ALTURA_LINHA_NOME * fontScale) + bottom;

  if (primeiraVez) {
    return <Redirect href="/boas-vindas" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.primaria,
        tabBarInactiveTintColor: cores.textoSuave,
        tabBarStyle: {
          height: alturaBarra,
          backgroundColor: cores.superficie,
          borderTopColor: cores.borda,
        },
        tabBarLabelStyle: { fontFamily: fontes.forte, fontSize: TAMANHO_NOME, lineHeight: ALTURA_LINHA_NOME },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Vender',
          tabBarIcon: ({ color, size }) => <Store color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="painel"
        options={{
          title: 'Painel',
          tabBarIcon: ({ color, size }) => <ChartColumn color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="mais"
        options={{
          title: 'Mais',
          tabBarIcon: ({ color, size }) => <Menu color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
