# Доклады Андрея Ерошкина

[Каталог](https://andreroshkin.github.io/talks/) · [Кабинет ДМС за 11 недель](https://andreroshkin.github.io/talks/dms/) · [Скачать автономную версию](https://andreroshkin.github.io/talks/dms.html)

Стрелки листают слайды, F включает полноэкранный режим. Для ссылки на конкретный слайд добавьте к адресу его номер, например [#17](https://andreroshkin.github.io/talks/dms/#17).

## Новый доклад

1. Добавьте файл `talks/<slug>/index.html` и изображения в `talks/<slug>/assets/`. За образец можно взять `talks/dms/`.
2. Подключите общие стили и навигацию из `../shared/` как в примере. Используйте относительные пути `assets/имя-файла` для изображений.
3. Добавьте карточку в корневой `index.html` со ссылками `./<slug>/` и `<slug>.html`.
4. Выполните `python3 build.py` и `python3 -m http.server 8000 --directory _site`. Откройте http://localhost:8000/.

После отправки изменений в main GitHub Actions собирает каталог, страницы докладов и автономные HTML-файлы и публикует их на Pages.
