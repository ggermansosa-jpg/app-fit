# App Fit

App web instalable en el teléfono (PWA) para llevar dieta, entrenamiento y progreso en pareja, cada uno con su perfil.

- **Hoy:** calorías y macros (Mifflin-St Jeor + déficit ajustable), desayuno, almuerzo, merienda y cena con gramos en crudo, y modo *evento nocturno* que reajusta el resto del día.
- **Entreno:** rutina del día a un toque, en casa (con el equipo que tengan) o gimnasio, con foco en los músculos elegidos y registro de kilos.
- **Progreso:** medidas semanales (peso, cintura, cadera, espalda, brazos, cuádriceps, piernas), gráficos y fotos comparadas.

Stack: Next.js, Supabase (base de datos, login y fotos) y Vercel.

## Puesta en marcha

1. **Supabase** (cuenta personal, no la de Nuez Co): crear un proyecto nuevo. En *SQL Editor* pegar todo `supabase/migrations/0001_init.sql` y tocar *Run*. Crea las tablas, la seguridad por hogar y el bucket privado `fotos`.
   - Opcional: en *Authentication → Sign In / Providers → Email* desactivar "Confirm email" para no tener que confirmar el mail al registrarse.
   - Cuando los dos tengan cuenta, conviene desactivar *Allow new users to sign up*.
2. **Vercel**: *Add New → Project*, importar este repositorio y cargar dos variables de entorno (Supabase → *Project Settings → API Keys*):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (la *anon* o *publishable*, nunca la *service_role* ni la *secret*)
3. Abrir la URL en el teléfono, crear la cuenta y elegir **Crear nuestro hogar**. La otra persona crea su cuenta y elige **Tengo un código** (el código está en *Perfil*).
4. Instalar: iPhone → Compartir → *Agregar a inicio*. Android → menú ⋮ → *Instalar app*.

## Desarrollo local

```bash
cp .env.example .env.local   # completar las dos variables
npm install
npm run dev
```

Con Docker se puede levantar Supabase local con `npx supabase start` (aplica la migración sola).
