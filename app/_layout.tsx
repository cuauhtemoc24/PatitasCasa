import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack>
      {/* El orden no importa, pero los nombres ('name') deben coincidir con tus archivos */}
      <Stack.Screen name="Login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ title: "Crear Cuenta" }} />
      <Stack.Screen
        name="index"
        options={{ headerShown: false, title: "Inicio" }}
      />
    </Stack>
  );
}
