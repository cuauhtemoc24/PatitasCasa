import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
// IMPORTAMOS ASYNCSTORAGE
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen() {
  const router = useRouter();
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");

  // Convertimos a asíncrona para buscar en la memoria
  const manejarLogin = async () => {
    if (!correo || !contrasena) {
      Alert.alert("Atención", "Por favor ingresa tu correo y contraseña.");
      return;
    }

    try {
      // 1. Buscamos la cuenta guardada en la memoria
      const usuarioString = await AsyncStorage.getItem("usuarioRegistrado");

      if (usuarioString !== null) {
        // 2. Si hay una cuenta, la convertimos de texto a objeto
        const usuarioGuardado = JSON.parse(usuarioString);

        // 3. Comparamos lo que escribió con lo que está guardado
        // Convertimos el correo a minúsculas por si el celular puso mayúscula inicial
        if (
          correo.toLowerCase() === usuarioGuardado.correo &&
          contrasena === usuarioGuardado.contrasena
        ) {
          // ¡Éxito! Lo dejamos pasar al Home
          router.replace("/");
        } else {
          Alert.alert("Error", "Correo o contraseña incorrectos.");
        }
      } else {
        // Si entra aquí, es porque nunca se ha registrado nadie en este celular
        Alert.alert(
          "No encontrado",
          "No tienes una cuenta registrada en este dispositivo. Por favor, regístrate primero.",
        );
      }
    } catch (error) {
      console.log("Error al intentar iniciar sesión:", error);
      Alert.alert("Error", "Ocurrió un problema al iniciar sesión.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Patitas a Casa 🐾</Text>

      <TextInput
        style={styles.input}
        placeholder="Correo electrónico"
        keyboardType="email-address"
        autoCapitalize="none"
        value={correo}
        onChangeText={setCorreo}
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        secureTextEntry
        value={contrasena}
        onChangeText={setContrasena}
      />

      <TouchableOpacity style={styles.boton} onPress={manejarLogin}>
        <Text style={styles.textoBoton}>Entrar</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/registrer")}>
        <Text style={styles.enlace}>¿No tienes cuenta? Regístrate aquí</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  boton: {
    backgroundColor: "#007BFF",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  textoBoton: { color: "#fff", fontWeight: "bold" },
  enlace: { color: "#007BFF", marginTop: 20, textAlign: "center" },
});
