#!/bin/sh
set -e

# Platform hosting memberi nomor port lewat variabel PORT.
PORT="${PORT:-10000}"
sed -i "s/^Listen .*/Listen $PORT/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:[0-9]*>/<VirtualHost *:$PORT>/" /etc/apache2/sites-available/000-default.conf

# Migrasi dijalankan setiap start (aman diulang).
php artisan storage:link --force
php artisan config:cache
php artisan migrate --force
php artisan db:seed --class=ProductionSeeder --force

chown -R www-data:www-data storage bootstrap/cache

exec apache2-foreground
