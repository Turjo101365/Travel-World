# ---------- Stage 1: build the React frontend ----------
FROM node:20-slim AS client
WORKDIR /app/client
COPY client/package.json client/package-lock.json ./
# The repo's node_modules were built on macOS, so install fresh for Linux.
RUN npm install --no-audit --no-fund \
 && (node -e "require('@rollup/rollup-linux-x64-gnu')" 2>/dev/null \
     || npm install --no-save --no-audit --no-fund @rollup/rollup-linux-x64-gnu)
COPY client/ ./
RUN rm -rf node_modules/.vite dist
# Leave empty to call the API on the same domain (one service serves both).
ARG VITE_BACKEND_ENDPOINT=
ENV VITE_BACKEND_ENDPOINT=${VITE_BACKEND_ENDPOINT}
RUN npm run build

# ---------- Stage 2: Laravel API + built frontend on Apache ----------
FROM php:8.4-apache

RUN apt-get update && apt-get install -y --no-install-recommends \
      git unzip libpq-dev libpng-dev libonig-dev libxml2-dev libzip-dev \
 && docker-php-ext-install pdo_pgsql pdo_mysql mbstring exif pcntl bcmath gd zip \
 && a2enmod rewrite \
 && apt-get clean && rm -rf /var/lib/apt/lists/*

ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
 && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY server/ ./
# The committed vendor folder is incomplete, so always install dependencies fresh.
RUN rm -rf vendor .env \
 && composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader

# Built frontend goes into Laravel's public folder.
COPY --from=client /app/client/dist/ ./public/

RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs storage/app/public bootstrap/cache \
 && chown -R www-data:www-data storage bootstrap/cache \
 && chmod -R 775 storage bootstrap/cache

COPY docker/start.sh /usr/local/bin/start.sh
RUN chmod +x /usr/local/bin/start.sh

ENV PORT=10000
EXPOSE 10000
CMD ["start.sh"]
