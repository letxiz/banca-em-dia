import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { NOME_BANCO, prepararBanco } from '@/data/db';
import { PrimeiraVezProvider } from '@/ui/primeira-vez';
import { cores } from '@/ui/tema';
import { VendaRecenteProvider } from '@/ui/venda-recente';

SplashScreen.preventAutoHideAsync();

export default function LayoutRaiz() {
  const [carregou, erro] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  // Se a fonte falhar, o app abre mesmo assim, com a letra do aparelho.
  if (!carregou && erro === null) {
    return null;
  }

  return (
    <SQLiteProvider databaseName={NOME_BANCO} onInit={prepararBanco}>
      <PrimeiraVezProvider>
        <VendaRecenteProvider>
          <Telas />
        </VendaRecenteProvider>
      </PrimeiraVezProvider>
    </SQLiteProvider>
  );
}

// Só aparece com o banco pronto, então é aqui que a tela de abertura sai.
function Telas() {
  useEffect(() => {
    SplashScreen.hide();
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.fundo } }} />
    </>
  );
}
