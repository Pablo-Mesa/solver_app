import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import Header from '../components/ui/Header';
import { obtenerProducciones, suscribirProduccionesSSE } from '../services/produccionService';
import { obtenerEmpresas } from '../services/empresaService';
import { API_PREF_URL_IMG } from '../config/api';
import DateTimePicker from '@react-native-community/datetimepicker';
import Svg, { Rect, Line } from 'react-native-svg';
import TarjetaInfo from '../components/ui/TarjetaInfo';
import { Picker } from '@react-native-picker/picker';

const formatoGuaranies = (valor) => {
  const numero = Number(valor) || 0;
  return `₲ ${numero.toLocaleString('es-PY')}`;
};

export default function ProduccionesScreen({ token, onVolver }) {
  const [empresas, setEmpresas] = useState([]);
  const [producciones, setProducciones] = useState([]);
  const [resumenGrupos, setResumenGrupos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState('');
  const [bloqueado, setBloqueado] = useState(false);

  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);

  const [empresaSeleccionada, setEmpresaSeleccionada] = useState('');
  const [appActiva, setAppActiva] = useState(AppState.currentState === 'active');

  const ultimoIdRef = useRef(0);

  const formatToYYYYMMDD = (dateObject) => {
    const year = dateObject.getFullYear();
    const month = String(dateObject.getMonth() + 1).padStart(2, '0');
    const day = String(dateObject.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const actualizarUltimoId = (lista) => {
    if (Array.isArray(lista) && lista.length > 0) {
      ultimoIdRef.current = Math.max(...lista.map((p) => Number(p.id) || 0));
    } else {
      ultimoIdRef.current = 0;
    }
  };

  const consultar_empresas = async () => {
    setCargando(true);
    setMensaje('');

    const resultado_empresa = await obtenerEmpresas(token);

    if (resultado_empresa && resultado_empresa.ok) {
      setEmpresas(resultado_empresa.empresas);
      setBloqueado(false);
    } else {
      console.warn('❌ Falló la consulta de empresas:', {
        mensaje: resultado_empresa?.mensaje,
        codigo: resultado_empresa?.codigo,
      });

      setEmpresas([]);
      setMensaje(resultado_empresa?.mensaje || 'Error desconocido');
      setBloqueado(resultado_empresa?.codigo === 403);
    }

    setCargando(false);
  };

  const consultar = async (fechaSeleccionada = null, empresaFiltro = null) => {
    setCargando(true);
    setMensaje('');

    const resultado = await obtenerProducciones(
      token,
      fechaSeleccionada,
      empresaFiltro
    );

    if (resultado.ok) {
      setProducciones(resultado.producciones);
      setResumenGrupos(resultado.resumenGrupos);
      actualizarUltimoId(resultado.producciones);
      setBloqueado(false);
    } else {
      setProducciones([]);
      setResumenGrupos([]);
      ultimoIdRef.current = 0;
      setMensaje(resultado.mensaje);
      setBloqueado(resultado.codigo === 403);
    }

    setCargando(false);
  };

  const consultarSilencioso = async (fechaSeleccionada, empresaFiltro) => {
    const resultado = await obtenerProducciones(
      token,
      fechaSeleccionada,
      empresaFiltro
    );

    if (resultado.ok) {
      setProducciones(resultado.producciones);
      setResumenGrupos(resultado.resumenGrupos);
      actualizarUltimoId(resultado.producciones);
      setBloqueado(false);
      setMensaje('');
    }
  };
  useEffect(() => {
    void consultar();
  }, [token]);

  useEffect(() => {
    void consultar_empresas();
  }, [token]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      const estaActiva = nextState === 'active';
      setAppActiva(estaActiva);

      if (estaActiva && token) {
        const fechaStr = formatToYYYYMMDD(date);
        void consultarSilencioso(fechaStr, empresaSeleccionada);
      }
    });
    return () => sub.remove();
  }, [token, date, empresaSeleccionada]);

  useEffect(() => {
    const fechaStr = formatToYYYYMMDD(date);
    const hoyStr = formatToYYYYMMDD(new Date());

    if (!token || !appActiva || fechaStr !== hoyStr) {
      return undefined;
    }

    const cancelarSSE = suscribirProduccionesSSE({
      token,
      fecha: fechaStr,
      empresa: empresaSeleccionada,
      ultimoId: ultimoIdRef.current,
      onNuevaProduccion: (nueva) => {
        if (nueva?.id) {
          ultimoIdRef.current = Math.max(ultimoIdRef.current, Number(nueva.id) || 0);
        }
        Vibration.vibrate(250);
        void consultarSilencioso(fechaStr, empresaSeleccionada);
      },
      onCambioEstado: () => {
        Vibration.vibrate(150);
        void consultarSilencioso(fechaStr, empresaSeleccionada);
      },
      onError: (err) => {
        console.warn('Reconectando stream de producciones SSE:', err?.message || err);
      },
    });

    return () => {
      if (typeof cancelarSSE === 'function') {
        cancelarSSE();
      }
    };
  }, [token, date, empresaSeleccionada, appActiva]);

  const totalServicios = resumenGrupos.reduce(
    (total, grupo) => total + Number(grupo.servicios || 0),
    0
  );

  const totalCostos = resumenGrupos.reduce(
    (total, grupo) => total + Number(grupo.costos || 0),
    0
  );

  const handleValueChange = (event, selectedDate) => {
    setShow(false);
    if (selectedDate) {
      setDate(selectedDate);
      void consultar(formatToYYYYMMDD(selectedDate), empresaSeleccionada);
      void consultar_empresas();
    }
  };

  const handleDismiss = () => {
    setShow(false);
  };

  return (
    <View style={[styles.container]}>
      <Header name_screen="Producción" />

      <ScrollView
        style={styles.pantalla}
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.fila}>
          <View style={styles.filaFecha}>
            <TextInput
              style={styles.campoFecha}
              value={date.toLocaleDateString()}
              placeholder="DD-MM-AAAA"
              autoCapitalize="none"
              editable={!cargando}
            />

            <View style={{ justifyContent: 'flex-start', alignItems: 'center', width: 'auto' }}>
              {show && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="default"
                  onValueChange={handleValueChange}
                  onDismiss={handleDismiss}
                />
              )}

              <View>
                <TouchableOpacity onPress={() => setShow(true)} activeOpacity={0.7}>
                  <Svg
                    width="26"
                    height="26"
                    viewBox="0 0 26 26"
                    fill="none"
                    stroke="#999999"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <Rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                    <Line x1="16" x2="16" y1="2" y2="6" />
                    <Line x1="8" x2="8" y1="2" y2="6" />
                    <Line x1="3" x2="21" y1="10" y2="10" />
                  </Svg>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <Picker
            selectedValue={empresaSeleccionada}
            onValueChange={(itemValue) => {
              setEmpresaSeleccionada(itemValue);
              void consultar(formatToYYYYMMDD(date), itemValue);
            }}
            style={styles.picker}
            dropdownIconColor="#666666"
          >
            <Picker.Item
              label="Selecciona una empresa..."
              value=""
              color="#333333"
            />

            {empresas.map((empresa) => (
              <Picker.Item
                key={empresa.id_grupo}
                label={empresa.nombre}
                value={empresa.id_grupo}
                color="#333333"
              />
            ))}
          </Picker>
        </View>

        {cargando ? (
          <ActivityIndicator size="large" style={styles.indicador} />
        ) : mensaje ? (
          <Text style={styles.mensaje}>{mensaje}</Text>
        ) : (
          <>
            {resumenGrupos.length === 0 ? (
              <Text style={styles.vacio}>No hay producciones para esta fecha.</Text>
            ) : (
              <>
                <ScrollView
                  style={styles.contenedorScroll}
                  contentContainerStyle={styles.contenidoScroll}
                  showsVerticalScrollIndicator={true}
                >
                  {producciones.map((produccion) => {
                    return (
                      <TarjetaInfo
                        key={produccion.id}
                        iconoUrl={`${API_PREF_URL_IMG}${produccion.grupo_icono}`}
                        empresa={produccion.grupo_nombre}
                        fecha={produccion.fecha_creacion}
                        accion={produccion.accion}
                        turno={produccion.turno}
                        tarifa={formatoGuaranies(produccion.tarifa_detalle)}
                        requiereFactura={produccion.requiere_factura}
                        rendicion={produccion.rendicion}
                      />
                    );
                  })}
                </ScrollView>

                {resumenGrupos.map((grupo, indice) => (
                  <View key={indice} style={styles.filaInformacion}>
                    <Text style={[styles.textoCelda, styles.colEmpresa]} numberOfLines={1}>
                      {grupo.grupo_nombre}
                    </Text>

                    <Text style={[styles.textoCelda, styles.colServicios]}>
                      {grupo.servicios}
                    </Text>

                    <Text style={[styles.textoCelda, styles.colTotal]}>
                      {formatoGuaranies(grupo.costos)}
                    </Text>
                  </View>
                ))}

                <View style={styles.filaInformacionNoBorderBottom}>
                  <Text style={[styles.textoCelda, styles.colEmpresa]}>Totales:</Text>

                  <Text style={[styles.textoCelda, styles.colServicios]}>
                    {totalServicios}
                  </Text>

                  <Text style={[styles.textoCelda, styles.colTotal]}>
                    {formatoGuaranies(totalCostos)}
                  </Text>
                </View>

                <View style={styles.filaInformacionNoBorderBottom}>
                  <Text style={[styles.textoCelda, styles.colEmpresa]}>Delivery:</Text>

                  <Text style={[styles.textoCelda, styles.colServicios]}>{'->'}</Text>

                  <Text style={[styles.textoCelda, styles.colTotal]}>
                    {formatoGuaranies(totalCostos - (totalCostos * 20) / 100)}
                  </Text>
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F5F6',
  },
  pantalla: {
    flex: 1,
    backgroundColor: '#F4F5F6',
  },
  contenido: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    backgroundColor: '#F4F5F6',
  },
  titulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563eb',
    textAlign: 'center',
  },
  textoVolver: {
    color: '#777',
    fontSize: 16,
    fontWeight: '600',
  },
  fila: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 10,
  },
  filaFecha: {
    width: 120,
    justifyContent: 'flex-start',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  campoFecha: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 6,
    padding: 6,
    textAlign: 'center',
  },
  botonDeshabilitado: {
    opacity: 0.6,
  },
  indicador: {
    marginTop: 35,
  },
  mensaje: {
    marginTop: 25,
    color: '#b91c1c',
    textAlign: 'center',
  },
  resumenGeneral: {
    backgroundColor: '#eff6ff',
    padding: 16,
    borderRadius: 10,
    marginTop: 16,
  },
  subtitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  tarjeta: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },
  nombreGrupo: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  fechaDetalle: {
    color: '#6b7280',
    fontSize: 12,
  },
  vacio: {
    color: '#666666',
    marginBottom: 12,
  },
  contenedorFila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  iconoPequeno: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    borderRadius: 6,
    marginRight: 6,
  },
  contenedorGrupo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    margin: 0,
    padding: 0,
  },
  filaInformacion: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#999',
    paddingVertical: 6,
    borderStyle: 'dashed',
  },
  filaInformacionNoBorderBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  textoCelda: {
    fontSize: 14,
    color: '#444',
  },
  iconoTabla: {
    width: 30,
    height: 30,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  colIcono: {
    flex: 1,
    alignItems: 'center',
  },
  colEmpresa: {
    flex: 4,
    paddingHorizontal: 8,
  },
  colServicios: {
    flex: 2.5,
    textAlign: 'center',
  },
  colTotal: {
    flex: 2.5,
    textAlign: 'right',
    fontWeight: '600',
    paddingRight: 4,
  },
  tarjetaInfoContainer: {
    gap: 4,
  },
  contenedorScroll: {
    height: 400,
    width: '100%',
  },
  contenidoScroll: {
    gap: 8,
    paddingBottom: 16,
  },
  picker: {
    height: 50,
    textAlign: 'right',
    width: '50%',
    backgroundColor: '#F4F5F6',    
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 6,
    padding: 0,
    margin: 0,
  },
});
