# Retro Pizza — imagen estática servida con Caddy
FROM caddy:2.11-alpine

# Configuración del servidor
COPY Caddyfile /etc/caddy/Caddyfile

# Sitio estático
COPY public /srv

# Railway inyecta PORT; el Caddyfile usa 8080 por defecto.
EXPOSE 8080
