/* HWtorrent — i18n (ru / en / uk / de) */
(function () {
  const LANG_KEY = 'hw.lang'
  const LANGS = ['ru', 'en', 'uk', 'de']
  const LOCALES = { ru: 'ru-RU', en: 'en-US', uk: 'uk-UA', de: 'de-DE' }
  const UNITS = {
    ru: ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ', 'ПБ'],
    en: ['B', 'KB', 'MB', 'GB', 'TB', 'PB'],
    uk: ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ', 'ПБ'],
    de: ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  }
  const SPEED_SUFFIX = { ru: '/с', en: '/s', uk: '/с', de: '/s' }

  // ru source -> { en, uk, de }
  const D = {
    'торрент-клиент': { en: 'torrent client', uk: 'торрент-клієнт', de: 'Torrent-Client' },
    'Свернуть': { en: 'Minimize', uk: 'Згорнути', de: 'Minimieren' },
    'Развернуть': { en: 'Maximize', uk: 'Розгорнути', de: 'Maximieren' },
    'Восстановить': { en: 'Restore', uk: 'Відновити', de: 'Wiederherstellen' },
    'Закрыть': { en: 'Close', uk: 'Закрити', de: 'Schließen' },
    'Свернуть окно': { en: 'Minimize window', uk: 'Згорнути вікно', de: 'Fenster minimieren' },
    'Добавить торрент': { en: 'Add torrent', uk: 'Додати торрент', de: 'Torrent hinzufügen' },
    'Добавить': { en: 'Add', uk: 'Додати', de: 'Hinzufügen' },
    'Фильтры': { en: 'Filters', uk: 'Фільтри', de: 'Filter' },
    'Все': { en: 'All', uk: 'Усі', de: 'Alle' },
    'Загружаются': { en: 'Downloading', uk: 'Завантажуються', de: 'Wird geladen' },
    'Раздаются': { en: 'Seeding', uk: 'Роздаються', de: 'Wird verteilt' },
    'Завершённые': { en: 'Completed', uk: 'Завершені', de: 'Abgeschlossen' },
    'Категории': { en: 'Categories', uk: 'Категорії', de: 'Kategorien' },
    'Игры': { en: 'Games', uk: 'Ігри', de: 'Spiele' },
    'Фильмы': { en: 'Movies', uk: 'Фільми', de: 'Filme' },
    'Софт': { en: 'Software', uk: 'Софт', de: 'Software' },
    'Другое': { en: 'Other', uk: 'Інше', de: 'Sonstiges' },
    'Скорость': { en: 'Speed', uk: 'Швидкість', de: 'Geschwindigkeit' },
    'порт': { en: 'port', uk: 'порт', de: 'Port' },
    'Настройки': { en: 'Settings', uk: 'Налаштування', de: 'Einstellungen' },
    'Все торренты': { en: 'All torrents', uk: 'Усі торренти', de: 'Alle Torrents' },
    'Пока пусто': { en: 'Empty for now', uk: 'Поки порожньо', de: 'Noch leer' },
    'В этой категории пока ничего нет': { en: 'Nothing in this category yet', uk: 'У цій категорії поки нічого немає', de: 'In dieser Kategorie ist noch nichts' },
    'Пока нет загрузок': { en: 'No downloads yet', uk: 'Завантажень поки немає', de: 'Noch keine Downloads' },
    'Добавьте magnet-ссылку или бросьте': { en: 'Add a magnet link or drop a', uk: 'Додайте magnet-посилання або перетягніть', de: 'Magnet-Link einfügen oder eine' },
    '.torrent-файл — загрузка появится здесь.': { en: '.torrent file — the download will appear here.', uk: '.torrent-файл — завантаження з’явиться тут.', de: '.torrent-Datei hierher — der Download erscheint dann hier.' },
    'Детали торрента': { en: 'Torrent details', uk: 'Деталі торрента', de: 'Torrent-Details' },
    'Скопировать инфохеш': { en: 'Copy info hash', uk: 'Копіювати інфохеш', de: 'Info-Hash kopieren' },
    'Открыть папку': { en: 'Open folder', uk: 'Відкрити папку', de: 'Ordner öffnen' },
    'Файлы': { en: 'Files', uk: 'Файли', de: 'Dateien' },
    'Пиры': { en: 'Peers', uk: 'Піри', de: 'Peers' },
    'Трекеры': { en: 'Trackers', uk: 'Трекери', de: 'Tracker' },
    'Инфо': { en: 'Info', uk: 'Інфо', de: 'Info' },
    'Пуск': { en: 'Start', uk: 'Пуск', de: 'Start' },
    'локальный торрент-клиент': { en: 'local torrent client', uk: 'локальний торрент-клієнт', de: 'lokaler Torrent-Client' },
    'Открыть HWtorrent': { en: 'Open HWtorrent', uk: 'Відкрити HWtorrent', de: 'HWtorrent öffnen' },
    'Обои и оформление': { en: 'Wallpaper & appearance', uk: 'Обої та оформлення', de: 'Hintergrund & Design' },
    'Magnet-ссылка, ссылка на .torrent или файл с диска': { en: 'Magnet link, .torrent URL or a local file', uk: 'Magnet-посилання, посилання на .torrent або файл з диска', de: 'Magnet-Link, .torrent-URL oder lokale Datei' },
    'или': { en: 'or', uk: 'або', de: 'oder' },
    'Перетащите .torrent сюда': { en: 'Drop a .torrent here', uk: 'Перетягніть .torrent сюди', de: '.torrent hierher ziehen' },
    'или нажмите, чтобы выбрать файл': { en: 'or click to choose a file', uk: 'або натисніть, щоб вибрати файл', de: 'oder klicken, um eine Datei zu wählen' },
    'Файл также можно бросить в любое место окна.': { en: 'You can also drop the file anywhere in the window.', uk: 'Файл також можна перетягнути в будь-яке місце вікна.', de: 'Die Datei kann auch an beliebiger Stelle im Fenster abgelegt werden.' },
    'Локальный клиент · применяется сразу': { en: 'Local client · applies immediately', uk: 'Локальний клієнт · застосовується одразу', de: 'Lokaler Client · sofort wirksam' },
    'Оформление': { en: 'Appearance', uk: 'Оформлення', de: 'Design' },
    'Обои рабочего стола': { en: 'Desktop wallpaper', uk: 'Обої робочого столу', de: 'Desktop-Hintergrund' },
    'Размытие обоев': { en: 'Wallpaper blur', uk: 'Розмиття обоїв', de: 'Hintergrund-Unschärfe' },
    'Затемнение': { en: 'Dimming', uk: 'Затемнення', de: 'Abdunklung' },
    'Загрузки': { en: 'Downloads', uk: 'Завантаження', de: 'Downloads' },
    'Папка загрузок': { en: 'Download folder', uk: 'Папка завантажень', de: 'Download-Ordner' },
    'Лимит скачивания, КБ/с': { en: 'Download limit, KB/s', uk: 'Ліміт завантаження, КБ/с', de: 'Download-Limit, KB/s' },
    'Лимит отдачи, КБ/с': { en: 'Upload limit, KB/s', uk: 'Ліміт роздачі, КБ/с', de: 'Upload-Limit, KB/s' },
    '0 КБ/с — без ограничения. Новые торренты сохраняются в указанную папку, активные продолжают качаться на месте.': {
      en: '0 KB/s means unlimited. New torrents are saved to this folder; active ones keep downloading in place.',
      uk: '0 КБ/с — без обмеження. Нові торренти зберігаються в цю папку, активні продовжують завантажуватися на місці.',
      de: '0 KB/s bedeutet unbegrenzt. Neue Torrents werden in diesem Ordner gespeichert; laufende laden am bisherigen Ort weiter.'
    },
    'Отмена': { en: 'Cancel', uk: 'Скасувати', de: 'Abbrechen' },
    'Сохранить': { en: 'Save', uk: 'Зберегти', de: 'Speichern' },
    'Убрать из списка': { en: 'Remove from list', uk: 'Прибрати зі списку', de: 'Aus Liste entfernen' },
    'Удалить торрент и файлы': { en: 'Delete torrent and files', uk: 'Видалити торрент і файли', de: 'Torrent und Dateien löschen' },
    'Отпустите, чтобы добавить торрент': { en: 'Drop to add the torrent', uk: 'Відпустіть, щоб додати торрент', de: 'Loslassen, um den Torrent hinzuzufügen' },
    '.torrent или magnet-ссылка': { en: '.torrent or magnet link', uk: '.torrent або magnet-посилання', de: '.torrent oder Magnet-Link' },

    'Метаданные': { en: 'Metadata', uk: 'Метадані', de: 'Metadaten' },
    'Загружается': { en: 'Downloading', uk: 'Завантажується', de: 'Wird geladen' },
    'Раздаётся': { en: 'Seeding', uk: 'Роздається', de: 'Wird verteilt' },
    'Завершён': { en: 'Completed', uk: 'Завершено', de: 'Abgeschlossen' },
    'Пауза': { en: 'Paused', uk: 'Пауза', de: 'Pausiert' },
    'Ошибка': { en: 'Error', uk: 'Помилка', de: 'Fehler' },
    'Ожидание': { en: 'Waiting', uk: 'Очікування', de: 'Warten' },
    'ожидание': { en: 'waiting', uk: 'очікування', de: 'wartet' },
    'осталось': { en: 'left', uk: 'залишилось', de: 'verbleibend' },
    'сид': { en: 'seed', uk: 'сид', de: 'Seed' },
    'на паузе': { en: 'paused', uk: 'на паузі', de: 'pausiert' },
    'поиск пиров': { en: 'searching for peers', uk: 'пошук пірів', de: 'Suche nach Peers' },
    'остановлен': { en: 'stopped', uk: 'зупинено', de: 'gestoppt' },
    'Продолжить': { en: 'Resume', uk: 'Продовжити', de: 'Fortsetzen' },
    'Пока нет подключённых пиров. Клиент ищет их через DHT и трекеры.': {
      en: 'No peers connected yet. The client is looking for them via DHT and trackers.',
      uk: 'Поки немає підключених пірів. Клієнт шукає їх через DHT і трекери.',
      de: 'Noch keine Peers verbunden. Der Client sucht sie über DHT und Tracker.'
    },
    'Трекеры не указаны. Поиск пиров идёт через DHT.': {
      en: 'No trackers specified. Peers are found via DHT.',
      uk: 'Трекери не вказані. Пошук пірів відбувається через DHT.',
      de: 'Keine Tracker angegeben. Peers werden über DHT gesucht.'
    },
    'Метаданные ещё не получены — файлы появятся после соединения с пирами': {
      en: 'Metadata not received yet — files will appear after connecting to peers',
      uk: 'Метадані ще не отримані — файли з’являться після з’єднання з пірами',
      de: 'Metadaten noch nicht empfangen — Dateien erscheinen nach der Verbindung mit Peers'
    },
    'В торренте нет файлов': { en: 'This torrent has no files', uk: 'У торренті немає файлів', de: 'Dieser Torrent enthält keine Dateien' },
    'Показано {shown} из {total} файлов — выберите файлы через торрент-клиент или уменьшите размер раздачи.': {
      en: 'Showing {shown} of {total} files — select files in the torrent client or reduce the torrent size.',
      uk: 'Показано {shown} з {total} файлів — виберіть файли через торрент-клієнт або зменшіть розмір роздачі.',
      de: 'Zeige {shown} von {total} Dateien — Dateien im Client auswählen oder den Torrent verkleinern.'
    },
    'Выбрать всю папку': { en: 'Select the whole folder', uk: 'Вибрати всю папку', de: 'Ganzen Ordner auswählen' },
    'Скачивать этот файл': { en: 'Download this file', uk: 'Завантажувати цей файл', de: 'Diese Datei herunterladen' },
    'Скопировать': { en: 'Copy', uk: 'Копіювати', de: 'Kopieren' },
    'Инфохеш': { en: 'Info hash', uk: 'Інфохеш', de: 'Info-Hash' },
    'Magnet-ссылка': { en: 'Magnet link', uk: 'Magnet-посилання', de: 'Magnet-Link' },
    'Папка': { en: 'Folder', uk: 'Папка', de: 'Ordner' },
    'Размер': { en: 'Size', uk: 'Розмір', de: 'Größe' },
    'Скачано': { en: 'Downloaded', uk: 'Завантажено', de: 'Geladen' },
    'Отдано': { en: 'Uploaded', uk: 'Віддано', de: 'Gesendet' },
    'Рейтинг': { en: 'Ratio', uk: 'Рейтинг', de: 'Quote' },
    'Файлов': { en: 'Files', uk: 'Файлів', de: 'Dateien' },
    'Частиц': { en: 'Pieces', uk: 'Частин', de: 'Teile' },
    'Добавлен': { en: 'Added', uk: 'Додано', de: 'Hinzugefügt' },
    'Создан': { en: 'Created', uk: 'Створено', de: 'Erstellt' },
    'Автор': { en: 'Author', uk: 'Автор', de: 'Autor' },
    'Комментарий': { en: 'Comment', uk: 'Коментар', de: 'Kommentar' },
    'Приватный': { en: 'Private', uk: 'Приватний', de: 'Privat' },
    'да': { en: 'yes', uk: 'так', de: 'ja' },
    'нет': { en: 'no', uk: 'ні', de: 'nein' },
    'раз в {n} с': { en: 'every {n}s', uk: 'кожні {n} с', de: 'alle {n} s' },

    'Скопировано в буфер обмена': { en: 'Copied to clipboard', uk: 'Скопійовано в буфер обміну', de: 'In die Zwischenablage kopiert' },
    'Скопировано': { en: 'Copied', uk: 'Скопійовано', de: 'Kopiert' },
    'Не удалось скопировать': { en: 'Could not copy', uk: 'Не вдалося скопіювати', de: 'Kopieren fehlgeschlagen' },
    'Ошибка {status}': { en: 'Error {status}', uk: 'Помилка {status}', de: 'Fehler {status}' },
    'Вставьте magnet-ссылку или ссылку на .torrent': { en: 'Paste a magnet link or a .torrent URL', uk: 'Вставте magnet-посилання або посилання на .torrent', de: 'Magnet-Link oder .torrent-URL einfügen' },
    'Добавляю…': { en: 'Adding…', uk: 'Додаю…', de: 'Wird hinzugefügt…' },
    'Торрент добавлен': { en: 'Torrent added', uk: 'Торрент додано', de: 'Torrent hinzugefügt' },
    'Добавлен «{name}»': { en: 'Added “{name}”', uk: 'Додано «{name}»', de: '„{name}“ hinzugefügt' },
    'Удалить торрент вместе со скачанными файлами? Это действие нельзя отменить.': {
      en: 'Delete the torrent together with downloaded files? This cannot be undone.',
      uk: 'Видалити торрент разом із завантаженими файлами? Цю дію не можна скасувати.',
      de: 'Torrent samt heruntergeladenen Dateien löschen? Dies kann nicht rückgängig gemacht werden.'
    },
    'Торрент и файлы удалены': { en: 'Torrent and files deleted', uk: 'Торрент і файли видалено', de: 'Torrent und Dateien gelöscht' },
    'Торрент убран из списка': { en: 'Torrent removed from the list', uk: 'Торрент прибрано зі списку', de: 'Torrent aus der Liste entfernt' },
    'Настройки сохранены': { en: 'Settings saved', uk: 'Налаштування збережено', de: 'Einstellungen gespeichert' },
    'Нужен .torrent-файл или magnet-ссылка': { en: 'A .torrent file or magnet link is required', uk: 'Потрібен .torrent-файл або magnet-посилання', de: 'Eine .torrent-Datei oder ein Magnet-Link ist erforderlich' },
    'Нет связи с сервером HWtorrent': { en: 'Cannot reach the HWtorrent server', uk: 'Немає зв’язку із сервером HWtorrent', de: 'Keine Verbindung zum HWtorrent-Server' },
    'Не удалось загрузить список обоев': { en: 'Could not load the wallpaper list', uk: 'Не вдалося завантажити список обоїв', de: 'Hintergrundliste konnte nicht geladen werden' },
    'Язык интерфейса': { en: 'Interface language', uk: 'Мова інтерфейсу', de: 'Sprache der Oberfläche' },
    'Язык изменён': { en: 'Language changed', uk: 'Мову змінено', de: 'Sprache geändert' },

    'Адрес': { en: 'Address', uk: 'Адреса', de: 'Adresse' },
    'Тип': { en: 'Type', uk: 'Тип', de: 'Typ' },
    'Клиент': { en: 'Client', uk: 'Клієнт', de: 'Client' },
    'Прогресс': { en: 'Progress', uk: 'Прогрес', de: 'Fortschritt' },
    'Флаги': { en: 'Flags', uk: 'Прапорці', de: 'Flags' },
    'Соединение': { en: 'Connection', uk: 'З’єднання', de: 'Verbindung' },
    'Входящее': { en: 'Incoming', uk: 'Вхідне', de: 'Eingehend' },
    'Исходящее': { en: 'Outgoing', uk: 'Вихідне', de: 'Ausgehend' },
    'зашифровано': { en: 'encrypted', uk: 'зашифровано', de: 'verschlüsselt' },
    'Пир': { en: 'Peer', uk: 'Пір', de: 'Peer' },

    'Трекер': { en: 'Tracker', uk: 'Трекер', de: 'Tracker' },
    'торрент': { en: 'torrent', uk: 'торрент', de: 'Torrent' },
    'торрента': { en: 'torrents', uk: 'торренти', de: 'Torrents' },
    'торрентов': { en: 'torrents', uk: 'торрентів', de: 'Torrents' },
    'пир': { en: 'peer', uk: 'пір', de: 'Peer' },
    'пира': { en: 'peers', uk: 'піри', de: 'Peers' },
    'пиров': { en: 'peers', uk: 'пірів', de: 'Peers' },
    'файл': { en: 'file', uk: 'файл', de: 'Datei' },
    'файла': { en: 'files', uk: 'файли', de: 'Dateien' },
    'файлов': { en: 'files', uk: 'файлів', de: 'Dateien' },
    'из': { en: 'of', uk: 'з', de: 'von' },
    'с': { en: 's', uk: 'с', de: 's' },
    'мин': { en: 'min', uk: 'хв', de: 'Min.' },
    'ч': { en: 'h', uk: 'год', de: 'Std.' },
    'дн': { en: 'd', uk: 'дн', de: 'T.' }
  }

  let lang = 'ru'
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (LANGS.includes(saved)) lang = saved
  } catch {}

  function tr (source) {
    if (lang === 'ru') return source
    const entry = D[source]
    return (entry && (entry[lang] || entry.en)) || source
  }

  function t (source, vars) {
    let out = tr(source)
    if (vars) {
      for (const key of Object.keys(vars)) out = out.split(`{${key}}`).join(String(vars[key]))
    }
    return out
  }

  function plural (n, one, few, many) {
    n = Number(n) || 0
    if (lang === 'en' || lang === 'de') return `${n} ${t(n === 1 ? one : many)}`
    const a = Math.abs(n) % 100
    const b = a % 10
    if (a > 10 && a < 20) return `${n} ${t(many)}`
    if (b === 1) return `${n} ${t(one)}`
    if (b >= 2 && b <= 4) return `${n} ${t(few)}`
    return `${n} ${t(many)}`
  }

  /* --- статические тексты страницы --- */

  const textNodes = []
  const attrNodes = []
  const ATTRS = ['title', 'aria-label', 'placeholder']
  let collected = false

  function collectStatic () {
    if (collected) return
    collected = true
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    let node
    while ((node = walker.nextNode())) {
      const value = node.nodeValue
      if (!value || !value.trim()) continue
      textNodes.push([node, value])
    }
    for (const el of document.querySelectorAll('[title], [aria-label], [placeholder]')) {
      const src = {}
      for (const attr of ATTRS) {
        if (el.hasAttribute(attr)) src[attr] = el.getAttribute(attr)
      }
      if (Object.keys(src).length) attrNodes.push([el, src])
    }
  }

  function translateValue (value) {
    const trimmed = value.trim()
    const translated = tr(trimmed)
    return translated === trimmed ? value : value.replace(trimmed, translated)
  }

  function applyStatic () {
    collectStatic()
    for (const [node, src] of textNodes) {
      if (node.isConnected) node.nodeValue = translateValue(src)
    }
    for (const [el, src] of attrNodes) {
      if (!el.isConnected) continue
      for (const attr of Object.keys(src)) el.setAttribute(attr, translateValue(src[attr]))
    }
    document.documentElement.lang = lang
  }

  function currentLang () { return lang }

  function setLang (next) {
    if (!LANGS.includes(next) || next === lang) return
    lang = next
    try { localStorage.setItem(LANG_KEY, lang) } catch {}
    applyStatic()
    window.dispatchEvent(new CustomEvent('hw:lang', { detail: { lang } }))
  }

  window.HWI18n = {
    LANGS,
    t,
    plural,
    tr,
    applyStatic,
    setLang,
    currentLang,
    locale: () => LOCALES[lang] || 'en-US',
    units: () => UNITS[lang] || UNITS.en,
    speedSuffix: () => SPEED_SUFFIX[lang] || '/s'
  }
})()
