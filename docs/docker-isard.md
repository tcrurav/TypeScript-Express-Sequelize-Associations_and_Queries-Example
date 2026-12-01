# Docker en Windows e IsardVDI

Docker Compose usa los mismos Dockerfiles y la misma versión de PostgreSQL en ambos entornos. En Windows, Vite y Express recargan el código al editarlo. En IsardVDI, Caddy sirve la compilación de React y reenvía al backend la API, las imágenes y las páginas EJS. React llama a `/api` en el mismo dominio que abrió el navegador.

| Servicio | Desarrollo | Producción |
| --- | --- | --- |
| React | Vite en `localhost:5173` | Archivos estáticos servidos por Caddy |
| Express | `localhost:3000` | Accesible desde Caddy por la red de Compose |
| PostgreSQL | Red de Compose | Red de Compose |
| Entrada pública | — | Caddy en TCP 80 y 443 |

## 1. Desarrollo en Windows

Con Docker Desktop iniciado en modo de contenedores Linux, ejecuta estos comandos en PowerShell desde la raíz del repositorio.

```powershell
docker compose up --build -d
docker compose ps -a
docker compose logs migrate
```

Abre [React](http://localhost:5173) o el [formulario EJS](http://localhost:3000/login). La cuenta inicial local es `tiburcio` / `mysecret`. El servicio `migrate` aplica migraciones y carga los datos de aula antes de arrancar Express. Su estado esperado es `Exited (0)`.

Los cambios en `backend/src` y `frontend/src` se recargan al guardar. Si cambias dependencias, migraciones o configuración de Vite, ejecuta de nuevo `docker compose up --build -d`. Usa `docker compose down` para parar el entorno conservando la base de datos y las imágenes subidas.

## 2. Preparar la VM y el bastión

Instala Docker Engine y los plugins Compose y Buildx en Ubuntu Server 26.04. Comprueba la instalación con `sudo docker version` y `sudo docker compose version`. [Instalación oficial de Docker Engine en Ubuntu](https://docs.docker.com/engine/install/ubuntu/)

Para entrar por SSH, sustituye los usuarios, el nombre del bastión y la IP privada del ejemplo por los del aula.

```bash
ssh -J alumno@bastion.aula.example alumno@10.0.0.25
```

Antes de desplegar, confirma con el administrador cómo llega el tráfico web a tu VM.

- **VM con entrada pública propia.** El registro DNS A apunta a la IP pública de la VM. Publica un AAAA únicamente si la VM es alcanzable por IPv6. Permite TCP 80 y 443 hacia Caddy.
- **VM privada detrás del bastión.** El DNS apunta a la entrada pública. El administrador debe configurar el reenvío de TCP 80 y 443 a la VM con Caddy. Si varios alumnos comparten una IP pública, la entrada necesita enrutar HTTP por nombre de host y TLS por SNI, o asignar IP públicas por VM. Un DNS distinto por alumno, por sí solo, deja el tráfico en los mismos puertos de la misma IP.
- **Bastión de SSH o proxy que termina TLS.** `ssh -J` habilita la administración. Si el bastión solo ofrece SSH, falta una entrada web pública. Si un proxy central termina TLS, el certificado que ve el navegador lo gestiona ese proxy. Para que lo gestione el Caddy de la VM con esta configuración, la entrada debe dejar pasar TLS hasta la VM. [HTTPS automático en Caddy](https://caddyserver.com/docs/automatic-https)

## 3. Desplegar en Ubuntu

Clona la misma revisión del repositorio que has probado en Windows. Prepara las variables desde Bash dentro del repositorio.

```bash
cp .env.production.example .env.production
chmod 600 .env.production
openssl rand -hex 32
nano .env.production
```

Ejecuta `openssl rand -hex 32` por separado para obtener un valor distinto para `DB_PASSWORD`, `JWT_SECRET`, `SESSION_SECRET` y `SEED_ADMIN_PASSWORD`. En `SITE_DOMAIN` pon el nombre público asignado, sin `https://` ni ruta. En `ACME_EMAIL` indica el correo de contacto. La contraseña de `tiburcio` se lee de `SEED_ADMIN_PASSWORD` al crear la cuenta inicial.

Define la función `prod` en cada sesión Bash para usar los archivos de producción.

```bash
prod() {
  sudo docker compose --env-file .env.production -f compose.yaml -f compose.prod.yaml "$@"
}

prod config --quiet
prod up --build -d
prod ps -a
prod logs migrate caddy
```

Caddy solicita y renueva los certificados automáticamente y conserva su estado en un volumen. Comprueba desde fuera de la VM que HTTP redirige a HTTPS y que HTTPS presenta un certificado válido.

```bash
curl -I http://bicis.alumno.example
curl -I https://bicis.alumno.example/
curl -I https://bicis.alumno.example/login
```

En el navegador, inicia sesión en React, comprueba que se cargan las bicicletas y sube una imagen. Abre también `/login` para probar la sesión EJS detrás de HTTPS. Si falla el certificado, revisa el DNS público, el camino de entrada por TCP 80 y 443 y `prod logs caddy`. Si falla el arranque de Express, revisa `prod logs migrate backend db`.

Para actualizar, lleva el repositorio a la revisión deseada y repite `prod up --build -d`. PostgreSQL, las imágenes subidas y el estado de Caddy sobreviven a `prod down`. Evita `down -v` con datos que debas conservar. Cambiar la variable de contraseña de PostgreSQL o la del usuario inicial después del primer arranque requiere cambiar también la credencial existente en la base.

## Práctica para el alumnado

1. Arranca el proyecto en Windows, modifica un componente React y comprueba la recarga.
2. Sube el cambio a Git y despliega esa revisión en la VM por el bastión.
3. Entrega la URL HTTPS, la revisión desplegada y evidencia de que el certificado es válido, el inicio de sesión funciona y una imagen sigue disponible después de recrear los contenedores con `prod down` y `prod up -d`.
4. Para aplicar el patrón a otro proyecto, adapta los Dockerfiles, las migraciones, las rutas del Caddyfile y las variables de entorno. Usa una ruta relativa para la API en producción.
