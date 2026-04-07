import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Linking,
    Platform,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function RegisterScreen() {
  const router = useRouter();

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [aceptaTerminos, setAceptaTerminos] = useState(false);

  // Función para abrir el enlace de las políticas en el navegador del celular
  const abrirPoliticas = () => {
    // Aquí pon el enlace a tu PDF o página de políticas real.
    // Por ahora puse un ejemplo oficial del INAI en México.
    const urlPoliticas =
      "https://home.inai.org.mx/wp-content/documentos/AvisosPrivacidad/INAI_Aviso_Privacidad_Integral.pdf";
    Linking.openURL(urlPoliticas).catch((err) =>
      console.error("No se pudo abrir la página", err),
    );
  };

  const manejarRegistro = async () => {
    if (!aceptaTerminos) {
      Alert.alert(
        "Aviso de Privacidad",
        "Debes aceptar el uso de tu ubicación y datos para poder registrarte y ayudar a buscar mascotas.",
      );
      return;
    }

    if (!nombre || !correo || !contrasena) {
      Alert.alert(
        "Campos incompletos",
        "Por favor llena todos tus datos para crear la cuenta.",
      );
      return;
    }

    try {
      const datosUsuario = {
        nombre: nombre,
        correo: correo.toLowerCase(),
        contrasena: contrasena,
      };

      await AsyncStorage.setItem(
        "usuarioRegistrado",
        JSON.stringify(datosUsuario),
      );

      Alert.alert("¡Éxito!", "Tu cuenta ha sido creada correctamente.", [
        { text: "Ir a Iniciar Sesión", onPress: () => router.push("/Login") },
      ]);
    } catch (error) {
      Alert.alert("Error", "Hubo un problema al guardar tu cuenta.");
      console.log(error);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <Text style={styles.titulo}>Crear Cuenta 🐶</Text>

      <TextInput
        style={styles.input}
        placeholder="Nombre completo"
        value={nombre}
        onChangeText={setNombre}
      />
      <TextInput
        style={styles.input}
        placeholder="Correo Electrónico"
        keyboardType="email-address"
        autoCapitalize="none"
        value={correo}
        onChangeText={setCorreo}
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        secureTextEntry={true}
        value={contrasena}
        onChangeText={setContrasena}
      />

      <View style={styles.filaTerminos}>
        <Switch
          value={aceptaTerminos}
          onValueChange={setAceptaTerminos}
          trackColor={{ false: "#767577", true: "#28a745" }}
          thumbColor={aceptaTerminos ? "#ffffff" : "#f4f3f4"}
        />

        {/* TEXTO CON ENLACE A LAS POLÍTICAS */}
        <View style={styles.contenedorTextoTerminos}>
          <Text style={styles.textoTerminos}>He leído y acepto el </Text>
          <TouchableOpacity onPress={abrirPoliticas}>
            <Text style={styles.enlacePrivacidad}>Aviso de Privacidad</Text>
          </TouchableOpacity>
          <Text style={styles.textoTerminos}>
            {" "}
            para el uso de mis datos y ubicación.
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.botonRegistrar} onPress={manejarRegistro}>
        <Text style={styles.textoBoton}>Registrarme</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/Login")}>
        <Text style={styles.enlaceLogin}>¿Ya tienes cuenta? Inicia Sesión</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#ffffff",
  },
  titulo: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 35,
    color: "#000",
  },
  input: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: "#fafafa",
  },

  // ESTILOS DE LA SECCIÓN DE TÉRMINOS
  filaTerminos: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
    paddingRight: 40,
  },
  contenedorTextoTerminos: {
    marginLeft: 10,
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  textoTerminos: { fontSize: 13, color: "#555", lineHeight: 20 },
  enlacePrivacidad: {
    fontSize: 13,
    color: "#007BFF",
    fontWeight: "bold",
    textDecorationLine: "underline",
    lineHeight: 20,
  },

  botonRegistrar: {
    backgroundColor: "#28a745",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  textoBoton: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  enlaceLogin: { color: "#007BFF", textAlign: "center", fontSize: 14 },
});
