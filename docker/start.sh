#!/bin/sh
# Container start-up: prepare the database, then run Apache.
set -e
cd /var/www/html

# Apache listens on the port Render provides (default 10000).
PORT="${PORT:-80}"
sed -ri "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# When the database is shared, keep this app's tables in their own schema.
if [ -n "$DATABASE_URL" ] && [ -n "$DB_SCHEMA" ] && [ "$DB_SCHEMA" != "public" ]; then
  php -r '
    $u = parse_url(getenv("DATABASE_URL"));
    $dsn = sprintf("pgsql:host=%s;port=%d;dbname=%s", $u["host"], $u["port"] ?? 5432, ltrim($u["path"], "/"));
    $pdo = new PDO($dsn, urldecode($u["user"]), urldecode($u["pass"] ?? ""));
    $schema = preg_replace("/[^a-z0-9_]/", "", strtolower(getenv("DB_SCHEMA")));
    $pdo->exec("CREATE SCHEMA IF NOT EXISTS \"$schema\"");
    echo "Schema $schema ready\n";
  '
fi

php artisan migrate --force
php artisan db:seed --force
php artisan storage:link 2>/dev/null || true

exec apache2-foreground
