FROM php:8.4-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates unzip libpng-dev libjpeg62-turbo-dev libfreetype6-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j"$(nproc)" pdo_mysql gd opcache \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

# Foto maksimal 2 MB (diperiksa Laravel); batas PHP sedikit di atasnya agar pesan errornya jelas.
RUN printf 'upload_max_filesize=3M\npost_max_size=8M\nexpose_php=Off\n' > /usr/local/etc/php/conf.d/findfy.ini

RUN sed -ri 's!/var/www/html!/var/www/html/public!g' /etc/apache2/sites-available/000-default.conf

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-scripts --no-autoloader --prefer-dist

COPY . .
RUN composer dump-autoload --no-dev --optimize \
    && chown -R www-data:www-data storage bootstrap/cache

CMD ["sh", "docker/start.sh"]
