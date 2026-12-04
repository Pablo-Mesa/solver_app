# Solver Mobile

Aplicación móvil de Solver dirigida a riders para consultar producciones y asistencias y registrar llegadas y salidas. Se encuentra en desarrollo y pruebas; las consultas y marcaciones requieren conexión con el servicio API configurado.

## Funcionalidades actuales

- Inicio de sesión y restauración de sesión para usuarios con rol `rider`.
- Consulta de producciones por fecha y empresa, con resumen de servicios y montos. La pantalla recibe actualizaciones de producciones mediante eventos del servidor.
- Consulta del historial de asistencias por fecha.
- Marcación de llegada con permiso y ubicación GPS en primer plano; la marcación de salida no solicita ubicación.
- Almacenamiento local del token de sesión mediante Expo SecureStore.

La app muestra datos obtenidos del servidor; el código revisado no implementa almacenamiento local del historial de producciones o asistencias.

### Flujo de navegación y sesión

```mermaid
flowchart TD
    Start([Inicio de la App]) --> CheckToken{¿Token en Expo SecureStore?}
    CheckToken -- No --> Login[Pantalla: Inicio de Sesión]
    Login -->|Credenciales válidas| SaveToken[Guardar token en SecureStore]
    SaveToken --> Home
    CheckToken -- Sí --> Validate[Validar sesión con API]
    Validate -- Inválido / Expirado --> Login
    Validate -- Válido --> Home[Panel Principal / Navegación por Estado]
    
    Home --> Prod[Pantalla: Producciones<br/>Filtro + SSE en tiempo real]
    Home --> Asis[Pantalla: Asistencias<br/>Historial + Marcaciones]
```

## Tecnologías y librerías principales

| Tecnología o librería | Versión declarada | Uso observado |
| --- | --- | --- |
| Expo | `~58.0.26` | Framework, herramientas de desarrollo y módulos nativos. |
| React | `19.3.0` | Componentes y estado local mediante hooks. |
| React Native | `0.88.1` | Interfaz móvil multiplataforma. |
| Expo Location | `~58.0.22` | Solicitud de permiso y lectura de ubicación para marcar llegadas. |
| Expo SecureStore | `~58.0.3` | Persistencia local del token de sesión. |
| `@react-native-community/datetimepicker` | `9.2.1` | Selección de fecha para consultas. |
| `@react-native-picker/picker` | `^2.11.4` | Filtro de empresa en producciones. |
| `react-native-svg` | `15.16.0` | Iconos SVG de calendario. |
| `react-native-sse` | `^1.2.1` | Recepción de eventos de producciones. |
| `react-native-safe-area-context` | `~5.11.1` | Áreas seguras de la interfaz. |
| `@expo/vector-icons` | `^15.1.1` | Iconografía de la interfaz. |
| `@react-three/fiber` y `@react-three/drei` | `^9.8.2` y `^10.7.9` | Componente de cubo 3D definido en `src/components/Cubo3D.js`. |

El proyecto está escrito en **JavaScript**; no se encontró configuración de TypeScript. La navegación entre pantallas está implementada en `App.js` con estado local (`useState`), sin Expo Router ni React Navigation. El estado de la aplicación también se gestiona con hooks de React; no se encontró una librería global de estado.

`package.json` también declara `react-native-maps`, NativeWind y Tailwind CSS, pero no se encontraron importaciones de esas dependencias en `src/`.

## Requisitos previos y versiones

### Versiones del proyecto

Las versiones declaradas en `package.json` incluyen Expo `~58.0.26`, React Native `0.88.1` y React `19.3.0`. El lockfile es `pnpm-lock.yaml` (formato de lockfile v9). La versión exacta resuelta para algunos paquetes puede diferir del rango declarado.

### Compatibilidad recomendada oficialmente

Según la [referencia de Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/), consultada el **4 de diciembre de 2026**:

- SDK 58 está asociado con React Native `0.88`, React `19.3.0` y React Native Web `0.21.0`.
- La versión mínima de Node.js indicada para SDK 58 es `22.13.x`.
- Los requisitos de plataforma de SDK 58 incluyen Android 7 o posterior, Android SDK Platform 37 para compilar, iOS 16.4 o posterior y Xcode 26.4 o posterior.
- La [guía de configuración de Expo](https://docs.expo.dev/get-started/set-up-your-environment/) indica JDK 17 y Android Studio para compilaciones Android locales. Las compilaciones locales para iOS requieren macOS y Xcode.
- Expo recomienda development builds para proyectos que necesitan módulos nativos; este repositorio declara un perfil `development` con `developmentClient: true` en `eas.json`. Consulta la [guía de development builds](https://docs.expo.dev/develop/development-builds/introduction/).

La comprobación `pnpm exec expo install --check`, ejecutada al preparar este README, señaló diferencias entre las dependencias actuales y las versiones que espera Expo:

| Paquete | Versión actual declarada/resuelta | Versión esperada por la comprobación |
| --- | --- | --- |
| `expo` | `~58.0.26` / `58.0.26` | `~58.1.1` |
| `expo-location` | `~58.0.22` / `58.0.22` | `~58.0.24` |
| `react-native-svg` | `15.16.0` / `15.16.1` | `15.16.0` |

La comprobación terminó con advertencias de dependencias desactualizadas; no se actualizaron paquetes como parte de esta documentación.

### Versiones probadas

El documento [SOLVER_MOBILE_ESTADO.md](./SOLVER_MOBILE_ESTADO.md) registra una prueba integral exitosa el **23 de octubre de 2026**, pero no especifica las versiones de Node.js, Expo, sistema operativo o dispositivo usadas. El [workflow de Android](./.github/workflows/build-apk.yml) configura Node.js 22, pnpm 10 y Java 17; no fija la versión de parche de Node.js ni constituye por sí solo evidencia de que una compilación reciente haya finalizado correctamente.

## Configuración y variables de entorno

No se encontraron archivos `.env` ni referencias a `process.env` o `EXPO_PUBLIC_*`.

La URL base de la API se define como la constante `API_BASE_URL` en `src/config/api.js`. Antes de probar la app, verifica que apunte al servidor de desarrollo correspondiente. No se incluye aquí el valor actual de esa URL.

## Instalación y ejecución

Se utiliza **pnpm**, según `pnpm-lock.yaml`. Desde la raíz del repositorio:

```bash
pnpm install
```

Los siguientes comandos corresponden a los scripts declarados en `package.json`:

| Comando | Acción |
| --- | --- |
| `pnpm start` | Inicia Expo para desarrollo. |
| `pnpm android` | Ejecuta `expo run:android` y compila/ejecuta la app localmente en Android. Requiere Android Studio, Android SDK Platform 37 y JDK 17 configurados. |
| `pnpm ios` | Ejecuta `expo run:ios` localmente. Requiere macOS y Xcode 26.4 o posterior. |
| `pnpm web` | Inicia Expo para web. La existencia del script no implica que todas las funciones nativas estén disponibles en navegador. |

El perfil `preview` de `eas.json` está configurado para generar un APK mediante EAS. El workflow manual de GitHub Actions también define una compilación Android local en Linux. Estos procesos no son scripts de `package.json`.

## Estructura del proyecto

```text
.
├── android/                     # Proyecto nativo Android
├── assets/                      # Recursos gráficos
├── src/
│   ├── components/              # Componentes reutilizables e interfaz
│   ├── config/                  # Configuración, incluida la URL base de API
│   ├── screens/                 # Inicio de sesión, producciones y asistencias
│   └── services/                # Comunicación con API y almacenamiento de sesión
├── .github/workflows/           # Workflow de compilación Android
├── App.js                       # Composición de pantallas y navegación
├── app.json                     # Configuración de Expo y plugins nativos
├── eas.json                     # Perfiles de compilación EAS
├── index.js                     # Registro del componente raíz con Expo
├── metro.config.js              # Configuración de Metro
├── package.json                 # Dependencias y scripts
└── pnpm-lock.yaml               # Versiones resueltas de dependencias
```
