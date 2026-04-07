import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import MapView, { Callout, Marker } from "react-native-maps";

type ReportePerrito = {
  id: string;
  nombre: string;
  raza: string;
  ubicacion: string;
  descripcion: string;
  latitud: number;
  longitud: number;
  usuarioReporta?: string;
};

export default function InicioScreen() {
  const router = useRouter();

  const [nombre, setNombre] = useState("");
  const [raza, setRaza] = useState("");
  const [ubicacion, setUbicacion] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [listaReportes, setListaReportes] = useState<ReportePerrito[]>([]);
  const [coordenadaSeleccionada, setCoordenadaSeleccionada] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const [nombreUsuarioActual, setNombreUsuarioActual] = useState("Anónimo");

  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  const cargarDatosIniciales = async () => {
    try {
      const usuarioString = await AsyncStorage.getItem("usuarioRegistrado");
      if (usuarioString !== null) {
        const usuarioGuardado = JSON.parse(usuarioString);
        setNombreUsuarioActual(usuarioGuardado.nombre);
      }

      const reportesString = await AsyncStorage.getItem("reportesPerritos");
      if (reportesString !== null) {
        setListaReportes(JSON.parse(reportesString));
      }
    } catch (error) {
      console.log("Error al cargar datos:", error);
    }
  };

  const subirReporte = async () => {
    if (!ubicacion || !descripcion || !coordenadaSeleccionada) {
      Alert.alert(
        "¡Faltan datos!",
        "Escribe la ubicación, descripción y TOCA EL MAPA para poner la banderita de dónde lo viste.",
      );
      return;
    }

    const nuevoReporte: ReportePerrito = {
      id: Date.now().toString(),
      nombre: nombre || "Desconocido",
      raza: raza || "No especificada",
      ubicacion: ubicacion,
      descripcion: descripcion,
      latitud: coordenadaSeleccionada.latitude,
      longitud: coordenadaSeleccionada.longitude,
      usuarioReporta: nombreUsuarioActual,
    };

    const nuevaLista = [nuevoReporte, ...listaReportes];
    setListaReportes(nuevaLista);

    try {
      await AsyncStorage.setItem(
        "reportesPerritos",
        JSON.stringify(nuevaLista),
      );
    } catch (error) {
      console.log("Error al guardar:", error);
    }

    setNombre("");
    setRaza("");
    setUbicacion("");
    setDescripcion("");
    setCoordenadaSeleccionada(null);
  };

  const cerrarSesion = () => {
    router.replace("/Login");
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.saludoUsuario}>Hola, {nombreUsuarioActual}</Text>
        <TouchableOpacity onPress={cerrarSesion}>
          <Text style={styles.textoCerrarSesion}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.titulo}>Reportar perrito perdido 🐾</Text>
      <Text style={styles.subtitulo}>
        Llena los datos y toca el mapa para ubicarlo.
      </Text>

      <View style={styles.contenedorMapa}>
        <MapView
          style={styles.mapa}
          initialRegion={{
            latitude: 21.8853,
            longitude: -102.2916,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
          onPress={(e) => setCoordenadaSeleccionada(e.nativeEvent.coordinate)}
        >
          {coordenadaSeleccionada && (
            <Marker
              coordinate={coordenadaSeleccionada}
              pinColor="blue"
              title="Punto seleccionado"
            />
          )}

          {listaReportes.map((reporte) => (
            <Marker
              key={reporte.id}
              coordinate={{
                latitude: reporte.latitud,
                longitude: reporte.longitud,
              }}
            >
              {/* PIN PERSONALIZADO CON EL NOMBRE DEL USUARIO */}
              <View style={styles.contenedorPinPersonalizado}>
                <View style={styles.etiquetaNombrePin}>
                  <Text style={styles.textoNombrePin} numberOfLines={1}>
                    {reporte.usuarioReporta || "Alguien"}
                  </Text>
                </View>
                <Text style={{ fontSize: 30 }}>📍</Text>
              </View>

              {/* BURBUJA DE RESUMEN AL TOCAR EL PIN */}
              <Callout tooltip={true}>
                <View style={styles.burbujaPersonalizada}>
                  <Text style={styles.tituloBurbuja}>🐾 {reporte.nombre}</Text>
                  <View style={styles.lineaDivisora} />
                  <Text style={styles.textoBurbuja}>
                    <Text style={{ fontWeight: "bold" }}>Raza:</Text>{" "}
                    {reporte.raza}
                  </Text>
                  <Text style={styles.textoBurbuja}>
                    <Text style={{ fontWeight: "bold" }}>Visto en:</Text>{" "}
                    {reporte.ubicacion}
                  </Text>
                  <Text style={styles.textoDetalle} numberOfLines={2}>
                    {reporte.descripcion}
                  </Text>
                </View>
                <View style={styles.flechaBurbuja} />
              </Callout>
            </Marker>
          ))}
        </MapView>

        {coordenadaSeleccionada && (
          <TouchableOpacity
            style={styles.botonBorrarPin}
            onPress={() => setCoordenadaSeleccionada(null)}
          >
            <Text style={styles.textoBorrarPin}>✖ Quitar pin</Text>
          </TouchableOpacity>
        )}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Nombre del perrito"
        value={nombre}
        onChangeText={setNombre}
      />
      <TextInput
        style={styles.input}
        placeholder="Raza o cómo es"
        value={raza}
        onChangeText={setRaza}
      />
      <TextInput
        style={styles.input}
        placeholder="Colonia o calle escrita *"
        value={ubicacion}
        onChangeText={setUbicacion}
      />
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Descripción detallada *"
        multiline
        numberOfLines={3}
        value={descripcion}
        onChangeText={setDescripcion}
      />

      <TouchableOpacity style={styles.botonSubir} onPress={subirReporte}>
        <Text style={styles.textoBotonSubir}>Subir Reporte</Text>
      </TouchableOpacity>

      <Text style={styles.tituloLista}>Directorio de Perritos 👇</Text>

      {listaReportes.length === 0 ? (
        <Text style={styles.textoVacio}>Aún no hay reportes.</Text>
      ) : (
        listaReportes.map((reporte) => (
          <View key={reporte.id} style={styles.tarjeta}>
            <View style={styles.encabezadoTarjeta}>
              <Text style={styles.nombreTarjeta}>🐾 {reporte.nombre}</Text>
              <Text style={styles.textoUsuarioTarjeta}>
                👤 {reporte.usuarioReporta || "Alguien"}
              </Text>
            </View>
            <Text style={styles.textoTarjeta}>🐶 Raza: {reporte.raza}</Text>
            <Text style={styles.textoTarjeta}>
              📍 Visto en: {reporte.ubicacion}
            </Text>
            <Text style={styles.textoTarjeta}>
              📝 Detalles: {reporte.descripcion}
            </Text>
          </View>
        ))
      )}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#ffffff" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 30,
  },
  saludoUsuario: { color: "#555", fontSize: 14, fontStyle: "italic" },
  textoCerrarSesion: { color: "#dc3545", fontWeight: "bold" },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    color: "#333",
  },
  subtitulo: {
    fontSize: 14,
    textAlign: "center",
    color: "#666",
    marginBottom: 15,
  },

  contenedorMapa: {
    height: 280,
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#ccc",
    position: "relative",
  },
  mapa: { width: "100%", height: "100%" },
  botonBorrarPin: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  textoBorrarPin: { color: "#d9534f", fontWeight: "bold", fontSize: 12 },

  // ESTILOS DEL NOMBRE SOBRE EL PIN
  contenedorPinPersonalizado: {
    alignItems: "center",
    justifyContent: "center",
  },
  etiquetaNombrePin: {
    backgroundColor: "rgba(0, 123, 255, 0.9)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: -2,
    borderWidth: 1,
    borderColor: "white",
  },
  textoNombrePin: {
    color: "white",
    fontSize: 10,
    fontWeight: "bold",
    maxWidth: 80,
  },

  burbujaPersonalizada: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 10,
    width: 200,
    borderColor: "#e0e0e0",
    borderWidth: 1,
  },
  tituloBurbuja: {
    fontWeight: "bold",
    fontSize: 15,
    color: "#333",
    marginBottom: 2,
  },
  lineaDivisora: { height: 1, backgroundColor: "#eee", marginVertical: 4 },
  textoBurbuja: { fontSize: 12, color: "#555", marginBottom: 2 },
  textoDetalle: {
    fontSize: 11,
    color: "#888",
    fontStyle: "italic",
    marginTop: 4,
  },
  flechaBurbuja: {
    backgroundColor: "transparent",
    borderColor: "transparent",
    borderTopColor: "white",
    borderWidth: 16,
    alignSelf: "center",
    marginTop: -32,
    marginBottom: -16,
  },

  input: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    backgroundColor: "#fafafa",
  },
  textArea: { height: 80, textAlignVertical: "top" },
  botonSubir: {
    backgroundColor: "#ff6b6b",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 30,
  },
  textoBotonSubir: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  tituloLista: { fontSize: 18, fontWeight: "bold", marginBottom: 15 },

  tarjeta: {
    backgroundColor: "#fff9e6",
    borderColor: "#fde08b",
    borderWidth: 1,
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  encabezadoTarjeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  nombreTarjeta: { fontSize: 16, fontWeight: "bold" },
  textoUsuarioTarjeta: { fontSize: 12, color: "#007BFF", fontWeight: "bold" },
  textoTarjeta: { fontSize: 14, color: "#444", marginBottom: 3 },
  textoVacio: {
    textAlign: "center",
    color: "#888",
    fontStyle: "italic",
    marginTop: 10,
  },
});
