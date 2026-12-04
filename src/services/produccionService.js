import EventSource from 'react-native-sse';
import { API_BASE_URL } from '../config/api';

export async function obtenerProducciones(token, fecha = null, empresa = null) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) {
    return {
      ok: false,
      mensaje: 'Token de sesión inválido.',
      codigo: 401,
    };
  }

  try {
    const parametros = new URLSearchParams();

    if (fecha !== null) {
      parametros.append('fecha', fecha);
    }

    if (empresa !== null) {
      parametros.append('empresa', empresa);
    }

    const query = parametros.toString();

    const url = `${API_BASE_URL}/api/producciones${
      query ? `?${query}` : ''
    }`;

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    const datos = await respuesta.json();

    if (!respuesta.ok || datos.ok !== true) {
      return {
        ok: false,
        mensaje: datos.mensaje || 'No fue posible consultar las producciones.',
        codigo: respuesta.status,
      };
    }

    return {
      ok: true,
      fecha: datos.fecha,
      producciones: datos.producciones ?? [],
      resumenGrupos: datos.resumen_grupos ?? [],
    };

  } catch (error) {
    return {
      ok: false,
      mensaje: 'No fue posible conectar con el servidor.',
      errorConexion: true,
    };
  }
}

// ... tu función obtenerProducciones existente se mantiene intacta ...
export function suscribirProduccionesSSE({
  token,
  fecha,
  empresa = '',
  ultimoId = 0,
  onNuevaProduccion,
  onCambioEstado,
  onError,
}) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) {
    return null;
  }

  const parametros = new URLSearchParams();
  if (fecha) parametros.append('fecha', fecha);
  if (empresa !== '' && empresa !== null) parametros.append('empresa', String(empresa));
  parametros.append('ultimo_id', String(ultimoId || 0));

  const url = `${API_BASE_URL}/api/producciones/stream?${parametros.toString()}`;

  const es = new EventSource(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'text/event-stream',
    },
    pollingInterval: 3000, // reconexión automática limpia cuando el servidor cierra a los 25s
  });

  es.addEventListener('nueva_produccion', (event) => {
    if (!event?.data) return;
    try {
      const data = JSON.parse(event.data);
      onNuevaProduccion?.(data);
    } catch (e) {
      console.warn('Error parseando nueva_produccion SSE:', e);
    }
  });

  es.addEventListener('estado_produccion_actualizado', () => {
    onCambioEstado?.();
  });

  es.addEventListener('error', (event) => {
    onError?.(event);
  });

  return () => {
    es.removeAllEventListeners();
    es.close();
  };
}
