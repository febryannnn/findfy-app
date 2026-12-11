#!/bin/sh
set -e

# Render memberi nomor port lewat variabel PORT.
PORT="${PORT:-10000}"
sed -i "s/^Listen .*/Listen $PORT/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:[0-9]*>/<VirtualHost *:$PORT>/" /etc/apache2/sites-available/000-default.conf

# Paket gratis Render tidak punya shell, jadi migrasi dijalankan setiap start.
php artisan config:cache
php artisan migrate --force
php artisan db:seed --class=ProductionSeeder --force

chown -R www-data:www-data storage bootstrap/cache

exec apache2-foreground
