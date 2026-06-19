# SwapHome

Plataforma de intercambio de hogares segura y confiable que permite a los usuarios intercambiar viviendas con viajeros de todo el mundo.

## 🚀 Características

- **Intercambio de hogares**: Sistema de intercambio simultáneo y por puntos
- **Autenticación segura**: Integración con Supabase Auth
- **Sistema de reseñas ciego**: Las reseñas solo se publican cuando ambas partes las envían
- **Gestión de propiedades**: Publicación y gestión de propiedades con fotos, amenities y reglas
- **Sistema de mensajes**: Chat integrado para comunicación entre usuarios
- **Sistema de puntos**: Gamificación con puntos por intercambios exitosos
- **Verificación de usuarios**: Niveles de verificación para mayor seguridad
- **Pagos con Stripe**: Integración para planes premium y transacciones

## 🛠 Tecnologías

- **Frontend**: Next.js 16.2.9 (App Router)
- **UI Components**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS 4
- **Base de datos**: Supabase (PostgreSQL)
- **Autenticación**: Supabase Auth
- **Pagos**: Stripe
- **Email**: Resend
- **Mapas**: Mapbox
- **Icons**: Lucide React

## 📁 Estructura del Proyecto

```
swap-home/
├── src/
│   ├── app/                    # Páginas de Next.js (App Router)
│   │   ├── auth/              # Rutas de autenticación
│   │   │   ├── callback/      # Callback de OAuth
│   │   │   └── signout/       # Cerrar sesión
│   │   ├── dashboard/         # Dashboard principal
│   │   ├── login/             # Página de inicio de sesión
│   │   ├── messages/          # Sistema de mensajes
│   │   ├── my-properties/     # Gestión de propiedades del usuario
│   │   ├── my-swaps/          # Historial de intercambios
│   │   ├── onboarding/        # Completado de perfil
│   │   ├── properties/        # Explorar propiedades
│   │   │   └── [id]/         # Detalle de propiedad
│   │   ├── profile/           # Perfil de usuario
│   │   ├── review/            # Sistema de reseñas
│   │   │   └── [swapRequestId]/
│   │   ├── search/            # Búsqueda de propiedades
│   │   ├── signup/            # Registro de usuarios
│   │   ├── layout.tsx         # Layout principal
│   │   ├── page.tsx           # Landing page
│   │   └── globals.css        # Estilos globales
│   ├── components/
│   │   └── ui/                # Componentes UI (shadcn/ui)
│   ├── lib/
│   │   └── supabase/
│   │       ├── client.ts      # Cliente Supabase (browser)
│   │       └── server.ts      # Cliente Supabase (server)
│   └── types/
│       └── database.ts        # Tipos TypeScript de la BD
├── supabase/
│   └── schema.sql             # Schema de la base de datos
├── .env.local                 # Variables de entorno (local)
├── .env.example               # Ejemplo de variables de entorno
├── package.json               # Dependencias del proyecto
├── tsconfig.json              # Configuración TypeScript
└── next.config.ts             # Configuración Next.js
```

## ⚙️ Configuración del Entorno

### Prerrequisitos

- Node.js 20+ 
- npm, yarn, pnpm o bun
- Cuenta en Supabase
- Cuenta en Stripe (opcional, para pagos)

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd swap-home
```

### 2. Instalar dependencias

```bash
npm install
# o
yarn install
# o
pnpm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto con las siguientes variables:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=tu_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=tu_supabase_service_role_key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=tu_stripe_publishable_key
STRIPE_SECRET_KEY=tu_stripe_secret_key
STRIPE_WEBHOOK_SECRET=tu_stripe_webhook_secret

# Email (Resend)
RESEND_API_KEY=tu_resend_api_key
RESEND_FROM_EMAIL=noreply@swaphome.com

# Mapbox
NEXT_PUBLIC_MAPBOX_TOKEN=tu_mapbox_token

# App URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=SwapHome
```

### 4. Configurar la base de datos

1. Ve al dashboard de Supabase: https://supabase.com/dashboard
2. Crea un nuevo proyecto o usa uno existente
3. Navega al SQL Editor
4. Copia el contenido de `supabase/schema.sql`
5. Ejecuta el SQL para crear todas las tablas y políticas

### 5. Configurar autenticación en Supabase

En el dashboard de Supabase:
1. Ve a Authentication > Providers
2. Habilita Email provider
3. Configura Email templates (opcional)
4. Habilita Google OAuth (opcional)

## 🏃 Cómo Correr el Proyecto

### Desarrollo

```bash
npm run dev
# o
yarn dev
# o
pnpm dev
```

El servidor de desarrollo se iniciará en [http://localhost:3000](http://localhost:3000)

### Producción

```bash
# Construir la aplicación
npm run build

# Iniciar el servidor de producción
npm start
```

## 📊 Estructura de la Base de Datos

### Tablas Principales

- **users**: Perfiles de usuarios (extiende auth.users de Supabase)
- **properties**: Propiedades disponibles para intercambio
- **availability**: Disponibilidad de propiedades por fechas
- **swap_requests**: Solicitudes de intercambio
- **messages**: Mensajes entre usuarios
- **reviews**: Reseñas de intercambios
- **points_transactions**: Transacciones de puntos
- **reports**: Reportes de usuarios o propiedades
- **favorites**: Propiedades favoritas de usuarios

### Políticas de Seguridad (RLS)

Todas las tablas tienen Row Level Security (RLS) habilitado con políticas que:
- Permiten ver propiedades activas a cualquier usuario
- Permiten a los usuarios gestionar sus propios datos
- Protegen datos sensibles de usuarios no autenticados

## 🔐 Funcionalidades de Seguridad

- **Autenticación**: Supabase Auth con email y OAuth (Google)
- **Autorización**: RLS (Row Level Security) en todas las tablas
- **Verificación**: Niveles de verificación de usuarios (1, 2, 3)
- **Reseñas ciego**: Sistema de reseñas que solo se publican cuando ambas partes las envían
- **Middleware**: Protección de rutas y redirección basada en autenticación

## 📱 Páginas Principales

- **/**: Landing page con información del servicio
- **/login**: Inicio de sesión
- **/signup**: Registro de nuevos usuarios
- **/onboarding**: Completado de perfil después del registro
- **/dashboard**: Panel principal del usuario
- **/properties**: Explorar propiedades disponibles
- **/properties/[id]**: Detalle de una propiedad específica
- **/my-properties**: Gestión de propiedades del usuario
- **/my-swaps**: Historial de intercambios
- **/messages**: Sistema de mensajes
- **/profile**: Perfil de usuario
- **/review/[swapRequestId]**: Escribir reseñas de intercambios

## 🐛 Solución de Problemas

### Error: "Your project's URL and Key are required to create a Supabase client"
- Asegúrate de que `.env.local` existe y tiene las variables de Supabase configuradas
- Reinicia el servidor después de crear/modificar `.env.local`

### Error: "Could not find the table 'public.properties' in the schema cache"
- Ejecuta el archivo `supabase/schema.sql` en el SQL Editor de Supabase
- Verifica que todas las tablas se crearon correctamente

### Error: "email rate limit exceeded"
- Supabase tiene límites de envío de emails (1 hora en plan gratuito)
- Configura un servicio de email personalizado (Resend, SendGrid)
- Actualiza a plan Pro de Supabase para límites más altos

### Error 404 en /signup o /properties
- Verifica que los archivos `page.tsx` existan en los directorios correspondientes
- Reinicia el servidor de desarrollo

## 📝 Notas Importantes

- El proyecto usa Next.js 16.2.9 con Turbopack para desarrollo más rápido
- Los componentes UI son de shadcn/ui basados en Radix UI
- El sistema de reseñas es "ciego" - las reseñas solo se publican cuando ambas partes las envían
- El middleware protege rutas específicas y redirige usuarios no autenticados
- La base de datos usa UUIDs como identificadores primarios

## 🚀 Despliegue

### Vercel (Recomendado)

1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno en Vercel
3. Despliega automáticamente

### Otros proveedores

El proyecto puede desplegarse en cualquier plataforma que soporte Next.js:
- Netlify
- Railway
- Digital Ocean
- AWS Amplify

## 📄 Licencia

Este proyecto es privado y confidencial.

## 🤝 Contribuciones

Este es un proyecto privado. Las contribuciones no están aceptadas en este momento.
