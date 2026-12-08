
import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

export default function TarjetaInfo({
  iconoUrl,
  empresa,
  fecha,
  accion,
  turno,
  tarifa,
  requiereFactura,
  rendicion
}) {
  // Determinar el estado de la producción
  const requiereFacturaNumero = Number(requiereFactura);
  const rendicionNumero = Number(rendicion);

  let estadoRendicion = null;

  if (requiereFacturaNumero === 0) {
    estadoRendicion = 'Solo entrega';
  } else if (requiereFacturaNumero === 1 && rendicionNumero === 0) {
    estadoRendicion = 'Rendición pendiente';
  } else if (requiereFacturaNumero === 1 && rendicionNumero === 1) {
    estadoRendicion = 'Rendición realizada';
  }

  return (
    <View style={styles.contenedorPrincipal}>
      <View style={styles.tarjetaFila}>

        <View style={styles.contenedorIzquierdo}>

          <View style={styles.contenedorIcono}>
            {iconoUrl ? (
              <Image
                source={{ uri: iconoUrl }}
                style={styles.imagenIcono}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.fallbackIcono} />
            )}
          </View>

          <View style={styles.contenedorTextos}>
            <Text style={styles.textoEmpresa} numberOfLines={1}>
              {empresa}
            </Text>

            <Text style={styles.textoAccion}>
              {accion} • {turno}
            </Text>

            {estadoRendicion !== null && (
              <Text style={styles.textoEstadoRendicion}>
                {estadoRendicion}
              </Text>
            )}

            <Text style={styles.textoFecha}>
              {fecha}
            </Text>
          </View>

          <Text style={styles.textoTarifa}>
            {tarifa}
          </Text>
        </View>

        <View style={styles.contenedorDerecho} />

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedorPrincipal: {
    flexDirection: 'column',
    gap: 8,
    width: '100%',
    zIndex: 50,
  },
  tarjetaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    minHeight: 70,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  contenedorIzquierdo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  contenedorIcono: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 4,
    borderRadius: 8,
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagenIcono: {
    width: 46,
    height: 46,
    borderRadius: 50,
  },
  fallbackIcono: {
    width: 24,
    height: 24,
    backgroundColor: '#2b9875',
    borderRadius: 12,
  },
  contenedorTextos: {
    flex: 1,
  },
  textoEmpresa: {
    color: '#232531',
    fontWeight: 'bold',
    fontSize: 14,
  },
  textoAccion: {
    color: '#9ca3af',
    fontSize: 12,
    marginTop: 2,
  },
  textoEstadoRendicion: {
    color: '#2b9875',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 3,
  },
  textoFecha: {
    color: '#6b7280',
    fontSize: 10,
    marginTop: 2,
  },
  textoTarifa: {
    color: '#2b9875',
    fontWeight: 'bold',
    fontSize: 14,
  },
  contenedorDerecho: {
    marginLeft: 8,
    alignItems: 'flex-end',
  },
});
