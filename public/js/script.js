$(function () {
    $('.menu-button').click(function () {
        $('#site-menu').toggleClass('open');
        $(this).attr('aria-expanded', $('#site-menu').hasClass('open'));
    });

    function prepareImages() {
        $('img').on('error', function () {
            $(this).off('error').attr('src', 'images/placeholder.svg');
        }).each(function () {
            if (this.complete && this.naturalWidth === 0 && this.getAttribute('src')) {
                $(this).trigger('error');
            }
        });
    }
    prepareImages();

    if ($('#photo-dialog').length) {
        $('#photo-dialog').removeAttr('hidden').dialog({ autoOpen: false, modal: true, width: Math.min(800, window.innerWidth - 36) });
        $('.gallery-button').click(function () {
            var image = $(this).find('img');
            $('#large-photo').attr('src', image.attr('src')).attr('alt', image.attr('alt'));
            $('#photo-dialog').dialog('option', 'title', $(this).data('title')).dialog('open');
        });
    }

    if ($('#news-list').length) {
        var id = new URLSearchParams(window.location.search).get('id');
        if (id && $('#article').length) {
            $.getJSON('/api/news/' + encodeURIComponent(id), function (item) {
                $('#news-list').hide();
                var article = $('#article').removeAttr('hidden').addClass('paper');
                $('<a>').attr('href', 'news.html').text('← До всіх новин').appendTo(article);
                $('<h2>').addClass('mt-3').text(item.title).appendTo(article);
                $('<p>').addClass('text-muted small').text(item.category + ' · ' + item.event_date).appendTo(article);
                $('<img>').addClass('article-image').attr('src', 'images/' + item.image).attr('alt', item.title).appendTo(article);
                $('<p>').addClass('text-muted small').text('Фото ілюстративне.').appendTo(article);
                var paragraphs = item.content.split('\n\n');
                for (var i = 0; i < paragraphs.length; i++) {
                    $('<p>').text(paragraphs[i]).appendTo(article);
                }
                var source = $('<p>').appendTo(article);
                source.append('Джерело: ');
                $('<a>').attr({ href: item.source_url, target: '_blank', rel: 'noopener' }).text(item.source_name).appendTo(source);
                prepareImages();
            }).fail(function () {
                $('#news-list').text('Матеріал не знайдено. Поверніться до розділу новин.');
            });
        } else {
            $.getJSON('/api/news', function (items) {
                for (var i = 0; i < items.length; i++) {
                    var item = items[i];
                    var card = $('<article>').addClass('news-card').appendTo('#news-list');
                    $('<img>').attr('src', 'images/' + item.image).attr('alt', item.title).appendTo(card);
                    var body = $('<div>').addClass('news-body').appendTo(card);
                    $('<p>').addClass('news-category').text(item.category + ' · ' + item.event_date).appendTo(body);
                    $('<h3>').text(item.title).appendTo(body);
                    $('<p>').text(item.summary).appendTo(body);
                    $('<a>').attr('href', 'news.html?id=' + item.id).text('Читати далі →').appendTo(body);
                }
                prepareImages();
            }).fail(function () {
                $('#news-list').text('Не вдалося завантажити новини. Перевірте запуск сервера.');
            });
        }
    }
});
