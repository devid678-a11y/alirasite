// Product names, descriptions, images, and recommended retail prices from the user-provided GT dealer price list.
export const gtCategories: any[] = [
  {
    "id": "geodetic-equipment",
    "name": "Геодезическое оборудование",
    "parentId": null,
    "image": "/catalog-media/gt/highres/gt1002rw.webp"
  },
  {
    "id": "geodetic-tachometers",
    "name": "Тахеометры",
    "parentId": "geodetic-equipment",
    "image": "/catalog-media/gt/highres/gt1002rw.webp"
  },
  {
    "id": "geodetic-tachometer-accessories",
    "name": "Аккумуляторы и аксессуары для тахеометров",
    "parentId": "geodetic-tachometers"
  },
  {
    "id": "geodetic-gnss",
    "name": "GNSS-оборудование",
    "parentId": "geodetic-equipment",
    "image": "/catalog-media/gt/highres/p8global.webp"
  },
  {
    "id": "geodetic-gnss-receivers",
    "name": "GNSS-приёмники",
    "parentId": "geodetic-gnss",
    "image": "/catalog-media/gt/highres/p8global.webp"
  },
  {
    "id": "geodetic-gnss-base-stations",
    "name": "Базовые станции GNSS",
    "parentId": "geodetic-gnss",
    "image": "/catalog-media/gt/highres/net660i.webp"
  },
  {
    "id": "geodetic-gnss-radios",
    "name": "Радиомодемы GNSS",
    "parentId": "geodetic-gnss",
    "image": "/catalog-media/gt/highres/bs005.webp"
  },
  {
    "id": "geodetic-gnss-field-devices",
    "name": "Полевые контроллеры и ПО",
    "parentId": "geodetic-gnss",
    "image": "/catalog-media/gt/highres/d5.webp"
  },
  {
    "id": "geodetic-gnss-accessories",
    "name": "Аксессуары для GNSS-приёмников",
    "parentId": "geodetic-gnss"
  },
  {
    "id": "geodetic-3d-scanners",
    "name": "Лазерные 3D-сканеры",
    "parentId": "geodetic-equipment",
    "image": "/catalog-media/gt/highres/metacam.webp"
  },
  {
    "id": "geodetic-levels-theodolites",
    "name": "Нивелиры и теодолиты",
    "parentId": "geodetic-equipment"
  },
  {
    "id": "geodetic-optical-levels",
    "name": "Оптические нивелиры",
    "parentId": "geodetic-levels-theodolites",
    "image": "/catalog-media/gt/highres/sal32.webp"
  },
  {
    "id": "geodetic-level-kits",
    "name": "Комплекты нивелиров",
    "parentId": "geodetic-levels-theodolites",
    "image": "/catalog-media/gt/highres/gt32-kit.webp"
  },
  {
    "id": "geodetic-theodolites",
    "name": "Теодолиты",
    "parentId": "geodetic-levels-theodolites",
    "image": "/catalog-media/gt/image19.png"
  },
  {
    "id": "geodetic-accessories",
    "name": "Геодезические аксессуары",
    "parentId": "geodetic-equipment"
  },
  {
    "id": "geodetic-wooden-tripods",
    "name": "Деревянные штативы",
    "parentId": "geodetic-accessories",
    "image": "/catalog-media/gt/highres/sjw20.webp"
  },
  {
    "id": "geodetic-aluminum-tripods",
    "name": "Алюминиевые штативы",
    "parentId": "geodetic-accessories",
    "image": "/catalog-media/gt/highres/sja20f.webp"
  },
  {
    "id": "geodetic-survey-poles",
    "name": "Вехи",
    "parentId": "geodetic-accessories",
    "image": "/catalog-media/gt/highres/cls25.webp"
  },
  {
    "id": "geodetic-leveling-staves",
    "name": "Нивелирные рейки",
    "parentId": "geodetic-accessories",
    "image": "/catalog-media/gt/highres/rail33.webp"
  },
  {
    "id": "geodetic-tribrachs-adapters",
    "name": "Трегеры и адаптеры",
    "parentId": "geodetic-accessories",
    "image": "/catalog-media/gt/highres/aj12.webp"
  },
  {
    "id": "geodetic-reflectors-prisms",
    "name": "Отражатели и минипризмы",
    "parentId": "geodetic-accessories",
    "image": "/catalog-media/gt/highres/ak18m.webp"
  },
  {
    "id": "geodetic-bipods-tripods",
    "name": "Биподы и триподы",
    "parentId": "geodetic-accessories",
    "image": "/catalog-media/gt/highres/bipod.webp"
  },
  {
    "id": "geodetic-measuring-wheels",
    "name": "Дорожные колёса",
    "parentId": "geodetic-accessories",
    "image": "/catalog-media/gt/highres/wheel.webp"
  }
];

export const gtProducts: any[] = [
  {
    "id": "geodetic-takheometr-gt1002rw",
    "name": "Тахеометр GT1002RW",
    "brand": "GT",
    "categoryId": "geodetic-tachometers",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "210 000 ₽",
    "description": "Тахеометр с угловой точностью 2\" c безотражательным дальномером до 1200м, буквенно-цифровой клавиатурой и монохромным ЖК дисплеем с двух сторон прибора, модулем Bluetooth, USB портом. В комплекте: тахеометр, трегер, 2 аккумулятора, зарядное устройство, кабель передачи данных (RS232/USB), руководство пользователя, чехол от дождя, кейс.",
    "specs": {
      "Угловая точность": "2″",
      "Безотражательный дальномер": "до 1200 м",
      "Клавиатура": "буквенно-цифровая",
      "Дисплей": "монохромный ЖК, с двух сторон прибора",
      "Интерфейсы": "Bluetooth, USB"
    },
    "image": "/catalog-media/gt/highres/gt1002rw.webp",
    "images": [
      "/catalog-media/gt/highres/gt1002rw.webp",
      "/catalog-media/gt/highres/gt1002rw-2.webp",
      "/catalog-media/gt/highres/gt1002rw-3.webp",
      "/catalog-media/gt/highres/gt1002rw-4.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-tachometers"
  },
  {
    "id": "geodetic-takheometr-gt-362r10-2",
    "name": "Тахеометр GT-362R10 2″",
    "brand": "GT",
    "categoryId": "geodetic-tachometers",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "300 000 ₽",
    "description": "Тахеометр с угловой точностью 2\" под управлением ОС Android 9.0, с безотражательным дальномером до 1200м, створоуказателем, автоматическим измерением высоты прибора (AutoHeight), цветным сенсорным LCD экраном диагональю 5\" с двух сторон прибора, GSM модемом, модулями Bluetooth и Wi-Fi, USB портом. В комплекте: тахеометр, трегер, 2 аккумулятора, зарядное устройство, кабель передачи данных (mini-USB), отражательная пластина, руководство пользователя, инструменты для юстировки, кейс с ремнями для переноски.",
    "specs": {
      "Угловая точность": "2″",
      "Операционная система": "Android 9.0",
      "Безотражательный дальномер": "до 1200 м",
      "Функции": "створоуказатель, автоматическое измерение высоты прибора AutoHeight",
      "Дисплей": "цветной сенсорный LCD, 5″, с двух сторон прибора",
      "Интерфейсы": "GSM, Bluetooth, Wi-Fi, USB"
    },
    "image": "/catalog-media/gt/highres/gt362r10.webp",
    "images": [
      "/catalog-media/gt/highres/gt362r10.webp",
      "/catalog-media/gt/highres/gt362r10-2.webp",
      "/catalog-media/gt/highres/gt362r10-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-tachometers"
  },
  {
    "id": "geodetic-akkumulyator-bdc25h-dlya-takheometra-gt1002rw",
    "name": "Аккумулятор BDC25H для тахеометра GT1002RW",
    "brand": "GT",
    "categoryId": "geodetic-tachometer-accessories",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "11 990 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/battery-bdc25h.webp",
    "categoryPath": "geodetic-equipment/geodetic-tachometers/geodetic-tachometer-accessories"
  },
  {
    "id": "geodetic-akkumulyator-li-50-dlya-takheometra-gt-362r10",
    "name": "Аккумулятор Li-50 для тахеометра GT-362R10",
    "brand": "GT",
    "categoryId": "geodetic-tachometer-accessories",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "11 990 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/battery-li50.webp",
    "categoryPath": "geodetic-equipment/geodetic-tachometers/geodetic-tachometer-accessories"
  },
  {
    "id": "geodetic-zaryadnoe-ustroystvo-3r10-n-dlya-takheometra-gt1002rw",
    "name": "Зарядное устройство 3Р10-N для тахеометра GT1002RW",
    "brand": "GT",
    "categoryId": "geodetic-tachometer-accessories",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "12 990 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/charger-3p10.webp",
    "categoryPath": "geodetic-equipment/geodetic-tachometers/geodetic-tachometer-accessories"
  },
  {
    "id": "geodetic-gnss-priemnik-gt-p8global",
    "name": "GNSS приёмник GT P8Global",
    "brand": "GT",
    "categoryId": "geodetic-gnss-receivers",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "120 000 ₽",
    "description": "Компактный приемник GT P8Global (2100 каналов) со встроенным инерциальным модулем IMU, GSM модемом, модулем Bluetooth, прием сигналов BDS, GPS, ГЛОНАСС, GALILEO, QZSS, SBAS и NavlC (IRNSS), L-Band. В комплекте: приёмник со встроенной АКБ, полнодиапазонная спиральная антенна, зарядное устройство (адаптер питания 220В + USB-кабель Type-C), переходник на веху с 5/8\" на 1/4\" кейс.",
    "specs": {
      "Количество каналов": "2100",
      "Инерциальный модуль": "IMU",
      "Связь": "GSM, Bluetooth",
      "Спутниковые системы": "BDS, GPS, ГЛОНАСС, GALILEO, QZSS, SBAS, NavlC (IRNSS)",
      "L-Band": "есть"
    },
    "image": "/catalog-media/gt/highres/p8global.webp",
    "images": [
      "/catalog-media/gt/highres/p8global.webp",
      "/catalog-media/gt/highres/p8global-2.webp",
      "/catalog-media/gt/highres/p8global-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-gnss/geodetic-gnss-receivers"
  },
  {
    "id": "geodetic-gnss-priemnik-gt-t10pro",
    "name": "GNSS приемник GT T10Pro",
    "brand": "GT",
    "categoryId": "geodetic-gnss-receivers",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "199 000 ₽",
    "description": "Многофункциональный приемник GT T10Pro (1408 каналов) со встроенным инерциальным модулем IMU, GSM и радио модемами, модулями NFC, Wi-Fi и Bluetooth, прием сигналов BDS, GPS, ГЛОНАСС, GALILEO, QZSS, SBAS, NavlC (IRNSS) и L-Band (опция). В комплекте: приёмник со встроенной АКБ, радиоантенна, зарядное устройство (адаптер питания 220В + USB-кабель Type-C), кейс.",
    "specs": {
      "Количество каналов": "1408",
      "Инерциальный модуль": "IMU",
      "Связь": "GSM, радиомодем, NFC, Wi-Fi, Bluetooth",
      "Спутниковые системы": "BDS, GPS, ГЛОНАСС, GALILEO, QZSS, SBAS, NavlC (IRNSS)",
      "L-Band": "опция"
    },
    "image": "/catalog-media/gt/highres/t10pro.webp",
    "images": [
      "/catalog-media/gt/highres/t10pro.webp",
      "/catalog-media/gt/highres/t10pro-2.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-gnss/geodetic-gnss-receivers"
  },
  {
    "id": "geodetic-gnss-priemnik-gt-t20pro",
    "name": "GNSS приёмник GT T20Pro",
    "brand": "GT",
    "categoryId": "geodetic-gnss-receivers",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "180 000 ₽",
    "description": "Высокопроизводительный приемник GT T20Pro (2100 каналов) со встроенным инерциальным модулем IMU, GSM и радио модемами, модулями, Wi-Fi и Bluetooth, прием сигналов BDS, GPS, ГЛОНАСС, GALILEO, QZSS, SBAS и NavlC (IRNSS), L-Band. В комплекте: приёмник со встроенной АКБ, радиоантенна, зарядное устройство (адаптер питания 220В + USB-кабель Type-C), кейс.",
    "specs": {
      "Количество каналов": "2100",
      "Инерциальный модуль": "IMU",
      "Связь": "GSM, радиомодем, Wi-Fi, Bluetooth",
      "Спутниковые системы": "BDS, GPS, ГЛОНАСС, GALILEO, QZSS, SBAS, NavlC (IRNSS)",
      "L-Band": "есть"
    },
    "image": "/catalog-media/gt/highres/t20pro.webp",
    "categoryPath": "geodetic-equipment/geodetic-gnss/geodetic-gnss-receivers"
  },
  {
    "id": "geodetic-gnss-priemnik-gt-tbase",
    "name": "GNSS приёмник GT tBase",
    "brand": "GT",
    "categoryId": "geodetic-gnss-receivers",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "189 000 ₽",
    "description": "Базовый приемник GT tBase (2100 каналов) с возможностью работы в режиме ровера, со встроенным инерциальным модулем IMU, GSM и радио модемами, модулями NFC, Wi-Fi и Bluetooth, удалённое управление через встроенный VPN, прием сигналов BDS, GPS, ГЛОНАСС, GALILEO, QZSS, SBAS, NavlC (IRNSS) и L-Band. В комплекте: приёмник со встроенной АКБ, радиоантенна, зарядное устройство (адаптер питания 220В + USB-кабель Type-C), пластина для измерения высоты, минивеха 30 см, кейс.",
    "specs": {
      "Количество каналов": "2100",
      "Режим работы": "возможность работы в режиме ровера",
      "Инерциальный модуль": "IMU",
      "Связь": "GSM, радиомодем, NFC, Wi-Fi, Bluetooth",
      "Удалённое управление": "через встроенный VPN",
      "Спутниковые системы": "BDS, GPS, ГЛОНАСС, GALILEO, QZSS, SBAS, NavlC (IRNSS), L-Band"
    },
    "image": "/catalog-media/gt/highres/tbase.webp",
    "images": [
      "/catalog-media/gt/highres/tbase.webp",
      "/catalog-media/gt/highres/tbase-2.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-gnss/geodetic-gnss-receivers"
  },
  {
    "id": "geodetic-gnss-priemnik-gt-visual",
    "name": "GNSS приёмник GT Visual",
    "brand": "GT",
    "categoryId": "geodetic-gnss-receivers",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "270 000 ₽",
    "description": "Приемник GT Visual (2100 каналов) с двумя камерами, лазерным дальномером, функцией видеовыноса и съёмки в дополненной реальности (AR), со встроенным инерциальным модулем IMU, GSM и радио модемами, модулями NFC, Wi-Fi и Bluetooth, прием сигналов BDS, GPS, ГЛОНАСС, GALILEO, QZSS, SBAS, NavlC (IRNSS) и L-Band. В комплекте: приёмник, 2 съёмных АКБ с \"горячей заменой\", радиоантенна, зарядное устройство - 2 шт., кабель передачи данных, кейс.",
    "specs": {
      "Количество каналов": "2100",
      "Камеры": "2",
      "Функции": "лазерный дальномер, видеовынос, съёмка в дополненной реальности (AR)",
      "Инерциальный модуль": "IMU",
      "Связь": "GSM, радиомодем, NFC, Wi-Fi, Bluetooth",
      "Спутниковые системы": "BDS, GPS, ГЛОНАСС, GALILEO, QZSS, SBAS, NavlC (IRNSS), L-Band"
    },
    "image": "/catalog-media/gt/highres/visual.webp",
    "images": [
      "/catalog-media/gt/highres/visual.webp",
      "/catalog-media/gt/highres/visual-2.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-gnss/geodetic-gnss-receivers"
  },
  {
    "id": "geodetic-gnss-priemnik-gt-visual-pro",
    "name": "GNSS приёмник GT Visual Pro",
    "brand": "GT",
    "categoryId": "geodetic-gnss-receivers",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "300 000 ₽",
    "description": "Приемник GT Visual Pro (2100 каналов) с двумя камерами, функцией видеовыноса и съёмки в дополненной реальности (AR), фотограмметрическим модулем, со встроенным инерциальным модулем IMU, GSM и радио модемами, модулями NFC, Wi-Fi и Bluetooth, прием сигналов BDS, GPS, ГЛОНАСС, GALILEO, QZSS, SBAS, NavlC (IRNSS) и L-Band. В комплекте: приёмник, 2 съёмных АКБ с \"горячей заменой\", радиоантенна, зарядное устройство - 2 шт., кабель передачи данных, кейс.",
    "specs": {
      "Количество каналов": "2100",
      "Камеры": "2",
      "Функции": "видеовынос, съёмка в дополненной реальности (AR), фотограмметрический модуль",
      "Инерциальный модуль": "IMU",
      "Связь": "GSM, радиомодем, NFC, Wi-Fi, Bluetooth",
      "Спутниковые системы": "BDS, GPS, ГЛОНАСС, GALILEO, QZSS, SBAS, NavlC (IRNSS), L-Band"
    },
    "image": "/catalog-media/gt/highres/visualpro.webp",
    "images": [
      "/catalog-media/gt/highres/visualpro.webp",
      "/catalog-media/gt/highres/visualpro-2.webp",
      "/catalog-media/gt/highres/visualpro-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-gnss/geodetic-gnss-receivers"
  },
  {
    "id": "geodetic-statsionarnaya-bazovaya-stantsiya-gt-net660i",
    "name": "Стационарная базовая станция GT NET660i",
    "brand": "GT",
    "categoryId": "geodetic-gnss-base-stations",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "189 000 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/net660i.webp",
    "images": [
      "/catalog-media/gt/highres/net660i.webp",
      "/catalog-media/gt/highres/net660i-2.webp",
      "/catalog-media/gt/highres/net660i-3.webp",
      "/catalog-media/gt/highres/net660i-4.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-gnss/geodetic-gnss-base-stations"
  },
  {
    "id": "geodetic-statsionarnaya-bazovaya-stantsiya-gt-net660",
    "name": "Стационарная базовая станция GT NET660",
    "brand": "GT",
    "categoryId": "geodetic-gnss-base-stations",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "289 000 ₽",
    "description": "Высокопроизводительный приемник GT NET660 (2100 каналов) на базе ОС Linux с независимыми правами интелектуальной собственности. В комплекте: приёмник со встроенной АКБ, блок питания 220В, кабель передачи данных Lemo 5 – DB9, кабель антенный 10 м., внешняя GNSS антенна AT0046, внешняя GSM антенна, Wi-Fi/Bluetooth антенна.",
    "specs": {
      "Количество каналов": "2100",
      "Операционная система": "Linux"
    },
    "image": "/catalog-media/gt/highres/net660.webp",
    "images": [
      "/catalog-media/gt/highres/net660.webp",
      "/catalog-media/gt/highres/net660-2.webp",
      "/catalog-media/gt/highres/net660-3.webp",
      "/catalog-media/gt/highres/net660-4.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-gnss/geodetic-gnss-base-stations"
  },
  {
    "id": "geodetic-vneshniy-radiomodem-gt-bs005",
    "name": "Внешний радиомодем GT BS005",
    "brand": "GT",
    "categoryId": "geodetic-gnss-radios",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "145 000 ₽",
    "description": "Радиомодем с настраиваемой мощностью 5-35W, передача поправок на расстояния до 30 км, частотный диапазон 410МГц~470МГц, встроенный Bluetooth, степень защиты IP67 В комплекте: радиомодем, радиоантенна 450-470 МГц с антенным кабелем 5м, Y-кабель питания/данных.",
    "specs": {
      "Мощность": "настраиваемая, 5–35 Вт",
      "Дальность передачи поправок": "до 30 км",
      "Частотный диапазон": "410–470 МГц",
      "Связь": "Bluetooth",
      "Степень защиты": "IP67"
    },
    "image": "/catalog-media/gt/highres/bs005.webp",
    "images": [
      "/catalog-media/gt/highres/bs005.webp",
      "/catalog-media/gt/highres/bs005-2.webp",
      "/catalog-media/gt/highres/bs005-3.webp",
      "/catalog-media/gt/highres/bs005-4.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-gnss/geodetic-gnss-radios"
  },
  {
    "id": "geodetic-polevoy-kontroller-gt-d5",
    "name": "Полевой контроллер GT D5",
    "brand": "GT",
    "categoryId": "geodetic-gnss-field-devices",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "69 000 ₽",
    "description": "Полевой контроллер GT D5 на базе ОС Android12, процессор 2,0 ГГц, экран 5,5\", память 128 Гб, клавиатура QWERTY, GSM модем, камера 13 Мп с автофокусом, Wi-Fi, Bluetooth, NFC, GNSS приёмник. В комплекте: контроллер со встроенной АКБ, зарядное устройство, стилус, ремешок для руки.",
    "specs": {
      "Операционная система": "Android 12",
      "Процессор": "2,0 ГГц",
      "Экран": "5,5″",
      "Память": "128 ГБ",
      "Клавиатура": "QWERTY",
      "Связь": "GSM, Wi-Fi, Bluetooth, NFC",
      "Камера": "13 Мп, автофокус",
      "Дополнительно": "встроенный GNSS-приёмник"
    },
    "image": "/catalog-media/gt/highres/d5.webp",
    "categoryPath": "geodetic-equipment/geodetic-gnss/geodetic-gnss-field-devices"
  },
  {
    "id": "geodetic-polevoe-po-dlya-kontrollera-na-baze-os-android-x-survey",
    "name": "Полевое ПО для контроллера на базе ОС Android X-Survey",
    "brand": "Unknown",
    "categoryId": "geodetic-gnss-field-devices",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "36 000 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/xsurvey.webp",
    "categoryPath": "geodetic-equipment/geodetic-gnss/geodetic-gnss-field-devices"
  },
  {
    "id": "geodetic-akkumulyator-tg-72-34l-dlya-priemnikov-gt-visual-visual-pro",
    "name": "Аккумулятор TG-72-34L для приёмников GT Visual/Visual Pro",
    "brand": "GT",
    "categoryId": "geodetic-gnss-accessories",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "11 990 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/battery-tg72.webp",
    "categoryPath": "geodetic-equipment/geodetic-gnss/geodetic-gnss-accessories"
  },
  {
    "id": "geodetic-lazernyy-3d-skaner-gt-metacam-air-2",
    "name": "Лазерный 3D сканер GT MetaCam Air 2",
    "brand": "GT",
    "categoryId": "geodetic-3d-scanners",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "399 000 ₽",
    "description": "Портативный 3D-сканер. Оснащенный высокоточным лидарным датчиком, широкоугольной картографической камерой (2 шт.) и встроенным модулем позиционирования RTK. В комплекте: сканер, защитный ударопрочный кейс, рукоятка со встроенным аккумулятором, подставка под сканер, блок зарядки USB-C 65W 3.3-21V/3A, кабель зарядки USB-C, адаптер для крепления на веху с резьбой 5/8, USB флэш-ключ активации программного обеспечения MetaCam Studio, магнитный держатель для телефона, кард-ридер, карта памяти MicroSD 256гб.",
    "specs": {
      "Датчик": "высокоточный лидар",
      "Картографическая камера": "2 широкоугольные камеры",
      "Позиционирование": "встроенный модуль RTK"
    },
    "image": "/catalog-media/gt/highres/metacam.webp",
    "images": [
      "/catalog-media/gt/highres/metacam.webp",
      "/catalog-media/gt/highres/metacam-2.webp",
      "/catalog-media/gt/highres/metacam-3.webp",
      "/catalog-media/gt/highres/metacam-4.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-3d-scanners"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-cst-berger-sal-32-nd",
    "name": "Оптический нивелир CST/berger SAL 32 ND",
    "brand": "CST/Berger",
    "categoryId": "geodetic-optical-levels",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "18 000 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/sal32.webp",
    "images": [
      "/catalog-media/gt/highres/sal32.webp",
      "/catalog-media/gt/highres/sal32-2.webp",
      "/catalog-media/gt/highres/sal32-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-optical-levels"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-sokkia-b40a",
    "name": "Оптический нивелир Sokkia B40A",
    "brand": "Sokkia",
    "categoryId": "geodetic-optical-levels",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "35 000 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/sokkia-b40a.webp",
    "images": [
      "/catalog-media/gt/highres/sokkia-b40a.webp",
      "/catalog-media/gt/highres/sokkia-b40a-2.webp",
      "/catalog-media/gt/highres/sokkia-b40a-3.webp",
      "/catalog-media/gt/highres/sokkia-b40a-4.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-optical-levels"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-sokkia-b30a",
    "name": "Оптический нивелир Sokkia B30A",
    "brand": "Sokkia",
    "categoryId": "geodetic-optical-levels",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "40 000 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/sokkia-b30a.webp",
    "images": [
      "/catalog-media/gt/highres/sokkia-b30a.webp",
      "/catalog-media/gt/highres/sokkia-b30a-2.webp",
      "/catalog-media/gt/highres/sokkia-b30a-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-optical-levels"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-sokkia-b20",
    "name": "Оптический нивелир Sokkia B20",
    "brand": "Sokkia",
    "categoryId": "geodetic-optical-levels",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "85 000 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/sokkia-b20.webp",
    "images": [
      "/catalog-media/gt/highres/sokkia-b20.webp",
      "/catalog-media/gt/highres/sokkia-b20-2.webp",
      "/catalog-media/gt/highres/sokkia-b20-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-optical-levels"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-gt-32x-bez-poverki",
    "name": "Оптический нивелир GT 32X (без поверки)",
    "brand": "GT",
    "categoryId": "geodetic-optical-levels",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "9 000 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "без поверки"
    },
    "image": "/catalog-media/gt/highres/gt32.webp",
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-optical-levels"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-gt-32x-reyka-3m-i-shtativ-sja10f",
    "name": "Оптический нивелир GT 32X, рейка 3м и штатив SJA10F",
    "brand": "GT",
    "categoryId": "geodetic-level-kits",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "14 200 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/gt32-kit.webp",
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-level-kits"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-gt-32x-reyka-4m-i-shtativ-sja10f",
    "name": "Оптический нивелир GT 32X, рейка 4м и штатив SJA10F",
    "brand": "GT",
    "categoryId": "geodetic-level-kits",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "14 500 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/gt32-kit.webp",
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-level-kits"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-gt-32x-reyka-5m-i-shtativ-sja10f",
    "name": "Оптический нивелир GT 32X, рейка 5м и штатив SJA10F",
    "brand": "GT",
    "categoryId": "geodetic-level-kits",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "14 700 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/gt32-kit.webp",
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-level-kits"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-gt-32x-reyka-7m-i-shtativ-sja10f",
    "name": "Оптический нивелир GT 32X, рейка 7м и штатив SJA10F",
    "brand": "GT",
    "categoryId": "geodetic-level-kits",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "16 000 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/gt32-kit.webp",
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-level-kits"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-cst-berger-sal-32-nd-reyka-3m-i-shtativ-sja10f",
    "name": "Оптический нивелир CST/Berger SAL 32 ND, рейка 3м и штатив SJA10F",
    "brand": "CST/Berger",
    "categoryId": "geodetic-level-kits",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "25 800 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/sal32.webp",
    "images": [
      "/catalog-media/gt/highres/sal32.webp",
      "/catalog-media/gt/highres/sal32-2.webp",
      "/catalog-media/gt/highres/sal32-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-level-kits"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-cst-berger-sal-32-nd-reyka-4m-i-shtativ-sja10f",
    "name": "Оптический нивелир CST/Berger SAL 32 ND, рейка 4м и штатив SJA10F",
    "brand": "CST/Berger",
    "categoryId": "geodetic-level-kits",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "26 100 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/sal32.webp",
    "images": [
      "/catalog-media/gt/highres/sal32.webp",
      "/catalog-media/gt/highres/sal32-2.webp",
      "/catalog-media/gt/highres/sal32-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-level-kits"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-cst-berger-sal-32-nd-reyka-5m-i-shtativ-sja10f",
    "name": "Оптический нивелир CST/Berger SAL 32 ND, рейка 5м и штатив SJA10F",
    "brand": "CST/Berger",
    "categoryId": "geodetic-level-kits",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "26 400 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/sal32.webp",
    "images": [
      "/catalog-media/gt/highres/sal32.webp",
      "/catalog-media/gt/highres/sal32-2.webp",
      "/catalog-media/gt/highres/sal32-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-level-kits"
  },
  {
    "id": "geodetic-opticheskiy-nivelir-cst-berger-sal-32-nd-reyka-7m-i-shtativ-sja10f",
    "name": "Оптический нивелир CST/Berger SAL 32 ND, рейка 7м и штатив SJA10F",
    "brand": "CST/Berger",
    "categoryId": "geodetic-level-kits",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "27 900 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/sal32.webp",
    "images": [
      "/catalog-media/gt/highres/sal32.webp",
      "/catalog-media/gt/highres/sal32-2.webp",
      "/catalog-media/gt/highres/sal32-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-level-kits"
  },
  {
    "id": "geodetic-elektronnyy-teodolit-cst-berger-dgt10",
    "name": "Электронный теодолит CST/Berger DGT10",
    "brand": "CST/Berger",
    "categoryId": "geodetic-theodolites",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "89 000 ₽",
    "description": "Теодолит с угловой точностью 5\", ЖК дисплей с двух сторон прибора, оптический центрир.",
    "specs": {
      "Угловая точность": "5″",
      "Дисплей": "ЖК, с двух сторон прибора",
      "Центрир": "оптический"
    },
    "image": "/catalog-media/gt/image19.png",
    "categoryPath": "geodetic-equipment/geodetic-levels-theodolites/geodetic-theodolites"
  },
  {
    "id": "geodetic-shtativ-gt-sjw20-legkiy-dvoynoy-zamok-fiberglass",
    "name": "Штатив GT SJW20 (лёгкий, двойной замок, фибергласс)",
    "brand": "GT",
    "categoryId": "geodetic-wooden-tripods",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "7 200 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "лёгкий, двойной замок, фибергласс"
    },
    "image": "/catalog-media/gt/highres/sjw20.webp",
    "images": [
      "/catalog-media/gt/highres/sjw20.webp",
      "/catalog-media/gt/highres/sjw20-2.webp",
      "/catalog-media/gt/highres/sjw20-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-wooden-tripods"
  },
  {
    "id": "geodetic-shtativ-gt-sjw40-ploskaya-golovka-dvoynoy-zamok-fiberglass-derevo",
    "name": "Штатив GT SJW40 (плоская головка, двойной замок, фибергласс/дерево)",
    "brand": "GT",
    "categoryId": "geodetic-wooden-tripods",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "10 700 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "плоская головка, двойной замок, фибергласс/дерево"
    },
    "image": "/catalog-media/gt/highres/sjw40.webp",
    "images": [
      "/catalog-media/gt/highres/sjw40.webp",
      "/catalog-media/gt/highres/sjw40-2.webp",
      "/catalog-media/gt/highres/sjw40-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-wooden-tripods"
  },
  {
    "id": "geodetic-shtativ-gt-sjw60-kruglaya-golovka-dvoynoy-zamok-fiberglass-derevo",
    "name": "Штатив GT SJW60 (круглая головка, двойной замок, фибергласс/дерево)",
    "brand": "GT",
    "categoryId": "geodetic-wooden-tripods",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "12 100 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "круглая головка, двойной замок, фибергласс/дерево"
    },
    "image": "/catalog-media/gt/highres/sjw60.webp",
    "images": [
      "/catalog-media/gt/highres/sjw60.webp",
      "/catalog-media/gt/highres/sjw60-2.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-wooden-tripods"
  },
  {
    "id": "geodetic-shtativ-gt-sja10f-alyuminiy-ploskaya-golovka-klipsa-vint",
    "name": "Штатив GT SJA10F (алюминий, плоская головка, клипса+винт)",
    "brand": "GT",
    "categoryId": "geodetic-aluminum-tripods",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "4 900 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "алюминий, плоская головка, клипса+винт"
    },
    "image": "/catalog-media/gt/highres/esja10f.webp",
    "images": [
      "/catalog-media/gt/highres/esja10f.webp",
      "/catalog-media/gt/highres/esja10f-2.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-aluminum-tripods"
  },
  {
    "id": "geodetic-shtativ-gt-sja20f-alyuminiy-ploskaya-golovka-zazhim-i-vint",
    "name": "Штатив GT SJA20F (алюминий, плоская головка, зажим и винт)",
    "brand": "GT",
    "categoryId": "geodetic-aluminum-tripods",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "5 900 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "алюминий, плоская головка, зажим и винт"
    },
    "image": "/catalog-media/gt/highres/sja20f.webp",
    "images": [
      "/catalog-media/gt/highres/sja20f.webp",
      "/catalog-media/gt/highres/sja20f-2.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-aluminum-tripods"
  },
  {
    "id": "geodetic-shtativ-gt-sja60f-alyuminiy-kruglaya-golovka-zazhim-i-vint",
    "name": "Штатив GT SJA60F (алюминий, круглая головка, зажим и винт)",
    "brand": "GT",
    "categoryId": "geodetic-aluminum-tripods",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "7 500 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "алюминий, круглая головка, зажим и винт"
    },
    "image": "/catalog-media/gt/highres/sja60f.webp",
    "images": [
      "/catalog-media/gt/highres/sja60f.webp",
      "/catalog-media/gt/highres/sja60f-2.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-aluminum-tripods"
  },
  {
    "id": "geodetic-shtativ-let-a-alyuminiy-elevatsionnyy-vysota-65-172-sm-zazhim-klipsa",
    "name": "Штатив LET-A (алюминий, элевационный, высота 65-172 см, зажим клипса)",
    "brand": "Unknown",
    "categoryId": "geodetic-aluminum-tripods",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "2 000 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "алюминий, элевационный, высота 65-172 см, зажим клипса"
    },
    "image": "/catalog-media/gt/highres/leta.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-aluminum-tripods"
  },
  {
    "id": "geodetic-vekha-cls25-sl-alyuminiy-teleskopicheskaya-zazhim-vint-2-5-m",
    "name": "Веха CLS25-SL (алюминий, телескопическая, зажим винт, 2.5 м)",
    "brand": "Unknown",
    "categoryId": "geodetic-survey-poles",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "6 790 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "алюминий, телескопическая, зажим винт, 2.5 м"
    },
    "image": "/catalog-media/gt/highres/cls25.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-survey-poles"
  },
  {
    "id": "geodetic-vekha-cls36-sl-alyuminiy-teleskopicheskaya-zazhim-vint-3-6-m",
    "name": "Веха CLS36-SL (алюминий, телескопическая, зажим винт, 3.6 м)",
    "brand": "Unknown",
    "categoryId": "geodetic-survey-poles",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "8 490 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "алюминий, телескопическая, зажим винт, 3.6 м"
    },
    "image": "/catalog-media/gt/highres/cls36sl.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-survey-poles"
  },
  {
    "id": "geodetic-vekha-cls46-sl-alyuminiy-teleskopicheskaya-zazhim-vint-4-6-m",
    "name": "Веха CLS46-SL (алюминий, телескопическая, зажим винт, 4.6 м)",
    "brand": "Unknown",
    "categoryId": "geodetic-survey-poles",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "10 190 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "алюминий, телескопическая, зажим винт, 4.6 м"
    },
    "image": "/catalog-media/gt/highres/cls46sl.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-survey-poles"
  },
  {
    "id": "geodetic-vekha-cls50-sl-alyuminiy-teleskopicheskaya-zazhim-vint-5-0-m",
    "name": "Веха CLS50-SL (алюминий, телескопическая, зажим винт, 5.0 м)",
    "brand": "Unknown",
    "categoryId": "geodetic-survey-poles",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "11 000 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "алюминий, телескопическая, зажим винт, 5.0 м"
    },
    "image": "/catalog-media/gt/highres/cls50sl.webp",
    "images": [
      "/catalog-media/gt/highres/cls50sl.webp",
      "/catalog-media/gt/highres/cls50sl-2.webp",
      "/catalog-media/gt/highres/cls50sl-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-survey-poles"
  },
  {
    "id": "geodetic-vekha-cls36-fg-fiberglas-teleskopicheskaya-zazhim-vint-3-6-m",
    "name": "Веха CLS36-FG (фиберглас, телескопическая, зажим винт, 3.6 м)",
    "brand": "Unknown",
    "categoryId": "geodetic-survey-poles",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "15 000 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "фиберглас, телескопическая, зажим винт, 3.6 м"
    },
    "image": "/catalog-media/gt/highres/cls36fg.webp",
    "images": [
      "/catalog-media/gt/highres/cls36fg.webp",
      "/catalog-media/gt/highres/cls36fg-2.webp",
      "/catalog-media/gt/highres/cls36fg-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-survey-poles"
  },
  {
    "id": "geodetic-vekha-cls46-fg-fiberglas-teleskopicheskaya-zazhim-vint-4-6-m",
    "name": "Веха CLS46-FG (фиберглас, телескопическая, зажим винт, 4.6 м)",
    "brand": "Unknown",
    "categoryId": "geodetic-survey-poles",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "18 000 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "фиберглас, телескопическая, зажим винт, 4.6 м"
    },
    "image": "/catalog-media/gt/highres/cls46fg.webp",
    "images": [
      "/catalog-media/gt/highres/cls46fg.webp",
      "/catalog-media/gt/highres/cls46fg-2.webp",
      "/catalog-media/gt/highres/cls46fg-3.webp",
      "/catalog-media/gt/highres/cls46fg-4.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-survey-poles"
  },
  {
    "id": "geodetic-vekha-gls18-karbon-teleskopicheskaya-1-8-m-4-sektsii-v-slozhennom-vide-50-sm",
    "name": "Веха GLS18 (карбон, телескопическая, 1.8 м, 4 секции, в сложенном виде 50 см)",
    "brand": "Unknown",
    "categoryId": "geodetic-survey-poles",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "12 000 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "карбон, телескопическая, 1.8 м, 4 секции, в сложенном виде 50 см"
    },
    "image": "/catalog-media/gt/highres/gls18.webp",
    "images": [
      "/catalog-media/gt/highres/gls18.webp",
      "/catalog-media/gt/highres/gls18-2.webp",
      "/catalog-media/gt/highres/gls18-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-survey-poles"
  },
  {
    "id": "geodetic-vekha-gls22-karbon-2-sektsii-2-0-m",
    "name": "Веха GLS22 (карбон, 2 секции, 2.0 м)",
    "brand": "Unknown",
    "categoryId": "geodetic-survey-poles",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "10 990 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "карбон, 2 секции, 2.0 м"
    },
    "image": "/catalog-media/gt/highres/gls22.webp",
    "images": [
      "/catalog-media/gt/highres/gls22.webp",
      "/catalog-media/gt/highres/gls22-2.webp",
      "/catalog-media/gt/highres/gls22-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-survey-poles"
  },
  {
    "id": "geodetic-vekha-gls24-karbon-4-sektsii-2-0-m",
    "name": "Веха GLS24 (карбон, 4 секции, 2.0 м)",
    "brand": "Unknown",
    "categoryId": "geodetic-survey-poles",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "10 990 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "карбон, 4 секции, 2.0 м"
    },
    "image": "/catalog-media/gt/highres/gls24.webp",
    "images": [
      "/catalog-media/gt/highres/gls24.webp",
      "/catalog-media/gt/highres/gls24-2.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-survey-poles"
  },
  {
    "id": "geodetic-vekha-gls25-karbon-alyuminiy-teleskopicheskaya-2-5-m",
    "name": "Веха GLS25(карбон/алюминий, телескопическая, 2.5 м)",
    "brand": "Unknown",
    "categoryId": "geodetic-survey-poles",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "9 900 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "карбон/алюминий, телескопическая, 2.5 м"
    },
    "image": "/catalog-media/gt/highres/gls25.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-survey-poles"
  },
  {
    "id": "geodetic-reyka-tc2-33-alyuminiy-teleskopicheskaya-3-0-m-s-urovnem-i-chekhlom",
    "name": "Рейка TC2-33 (алюминий, телескопическая, 3.0 м, с уровнем и чехлом)",
    "brand": "Unknown",
    "categoryId": "geodetic-leveling-staves",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "2 900 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "алюминий, телескопическая, 3.0 м, с уровнем и чехлом"
    },
    "image": "/catalog-media/gt/highres/rail33.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-leveling-staves"
  },
  {
    "id": "geodetic-reyka-tc2-44-alyuminiy-teleskopicheskaya-4-0-m-s-urovnem-i-chekhlom",
    "name": "Рейка TC2-44 (алюминий, телескопическая, 4.0 м, с уровнем и чехлом)",
    "brand": "Unknown",
    "categoryId": "geodetic-leveling-staves",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "3 200 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "алюминий, телескопическая, 4.0 м, с уровнем и чехлом"
    },
    "image": "/catalog-media/gt/highres/rail44.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-leveling-staves"
  },
  {
    "id": "geodetic-reyka-tc2-55-alyuminiy-teleskopicheskaya-5-0-m-s-urovnem-i-chekhlom",
    "name": "Рейка TC2-55 (алюминий, телескопическая, 5.0 м, с уровнем и чехлом)",
    "brand": "Unknown",
    "categoryId": "geodetic-leveling-staves",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "3 500 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "алюминий, телескопическая, 5.0 м, с уровнем и чехлом"
    },
    "image": "/catalog-media/gt/highres/rail55.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-leveling-staves"
  },
  {
    "id": "geodetic-reyka-tc2-75-alyuminiy-teleskopicheskaya-7-0-m-s-urovnem-i-chekhlom",
    "name": "Рейка TC2-75 (алюминий, телескопическая, 7.0 м, с уровнем и чехлом)",
    "brand": "Unknown",
    "categoryId": "geodetic-leveling-staves",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "5 000 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "алюминий, телескопическая, 7.0 м, с уровнем и чехлом"
    },
    "image": "/catalog-media/gt/highres/rail75.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-leveling-staves"
  },
  {
    "id": "geodetic-treger-aj12-bez-opticheskogo-tsentrira",
    "name": "Трегер AJ12 (без оптического центрира)",
    "brand": "Unknown",
    "categoryId": "geodetic-tribrachs-adapters",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "5 250 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "без оптического центрира"
    },
    "image": "/catalog-media/gt/highres/aj12.webp",
    "images": [
      "/catalog-media/gt/highres/aj12.webp",
      "/catalog-media/gt/highres/aj12-2.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-tribrachs-adapters"
  },
  {
    "id": "geodetic-treger-aj12-d-s-opticheskim-tsentrirom",
    "name": "Трегер AJ12-D (с оптическим центриром)",
    "brand": "Unknown",
    "categoryId": "geodetic-tribrachs-adapters",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "9 000 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "с оптическим центриром"
    },
    "image": "/catalog-media/gt/highres/aj12d.webp",
    "images": [
      "/catalog-media/gt/highres/aj12d.webp",
      "/catalog-media/gt/highres/aj12d-2.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-tribrachs-adapters"
  },
  {
    "id": "geodetic-treger-aj12-l-s-lazernym-tsentrirom",
    "name": "Трегер AJ12-L (с лазерным центриром)",
    "brand": "Unknown",
    "categoryId": "geodetic-tribrachs-adapters",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "10 000 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "с лазерным центриром"
    },
    "image": "/catalog-media/gt/highres/aj12l.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-tribrachs-adapters"
  },
  {
    "id": "geodetic-treger-aj10-bez-opticheskogo-tsentrira",
    "name": "Трегер AJ10 (без оптического центрира)",
    "brand": "Unknown",
    "categoryId": "geodetic-tribrachs-adapters",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "7 000 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "без оптического центрира"
    },
    "image": "/catalog-media/gt/highres/aj10.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-tribrachs-adapters"
  },
  {
    "id": "geodetic-treger-aj10-d-s-opticheskim-tsentrirom",
    "name": "Трегер AJ10-D (с оптическим центриром)",
    "brand": "Unknown",
    "categoryId": "geodetic-tribrachs-adapters",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "8 300 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "с оптическим центриром"
    },
    "image": "/catalog-media/gt/highres/aj10d.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-tribrachs-adapters"
  },
  {
    "id": "geodetic-adapter-tregera-gt-al-3-povorotnyy-s-fiksatorom",
    "name": "Адаптер трегера GT AL-3 (поворотный, с фиксатором)",
    "brand": "GT",
    "categoryId": "geodetic-tribrachs-adapters",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "3 990 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "поворотный, с фиксатором"
    },
    "image": "/catalog-media/gt/highres/al3.webp",
    "images": [
      "/catalog-media/gt/highres/al3.webp",
      "/catalog-media/gt/highres/al3-2.webp",
      "/catalog-media/gt/highres/al3-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-tribrachs-adapters"
  },
  {
    "id": "geodetic-adapter-tregera-gt-al10-bez-opticheskogo-tsentrira",
    "name": "Адаптер трегера GT AL10 (без оптического центрира)",
    "brand": "GT",
    "categoryId": "geodetic-tribrachs-adapters",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "5 990 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "без оптического центрира"
    },
    "image": "/catalog-media/gt/highres/al10.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-tribrachs-adapters"
  },
  {
    "id": "geodetic-adapter-tregera-gt-al10-d-c-opticheskim-tsentrirom",
    "name": "Адаптер трегера GT AL10-D (c оптическим центриром)",
    "brand": "GT",
    "categoryId": "geodetic-tribrachs-adapters",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "8 490 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "c оптическим центриром"
    },
    "image": "/catalog-media/gt/highres/al10d.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-tribrachs-adapters"
  },
  {
    "id": "geodetic-otrazhatel-gt-ak18m-odnoprizmennyy-s-markoy-v-myagkoy-sumke-dlya-transportirovki",
    "name": "Отражатель GT AK18M (однопризменный, с маркой, в мягкой сумке для транспортировки)",
    "brand": "GT",
    "categoryId": "geodetic-reflectors-prisms",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "8 990 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "однопризменный, с маркой, в мягкой сумке для транспортировки"
    },
    "image": "/catalog-media/gt/highres/ak18m.webp",
    "images": [
      "/catalog-media/gt/highres/ak18m.webp",
      "/catalog-media/gt/highres/ak18m-2.webp",
      "/catalog-media/gt/highres/ak18m-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-reflectors-prisms"
  },
  {
    "id": "geodetic-otrazhatel-gt-ak18-svetodiodnaya-podsvetka-odnoprizmennyy-s-markoy-v-myagkoy-sumke-dlya-transportirovki",
    "name": "Отражатель GT AK18 (светодиодная подсветка, однопризменный, с маркой, в мягкой сумке для транспортировки)",
    "brand": "GT",
    "categoryId": "geodetic-reflectors-prisms",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "9 990 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "светодиодная подсветка, однопризменный, с маркой, в мягкой сумке для транспортировки"
    },
    "image": "/catalog-media/gt/highres/ak18.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-reflectors-prisms"
  },
  {
    "id": "geodetic-mini-prizma-gt-hdmini-103-s-minivekhoy-3-sektsii-po-60-sm-derzhatelem-urovnem-i-chekhlom",
    "name": "Мини-призма GT HDMINI 103 (с минивехой 3 секции по 60 см, держателем, уровнем и чехлом)",
    "brand": "GT",
    "categoryId": "geodetic-reflectors-prisms",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "8 100 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "с минивехой 3 секции по 60 см, держателем, уровнем и чехлом"
    },
    "image": "/catalog-media/gt/highres/hdmini103.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-reflectors-prisms"
  },
  {
    "id": "geodetic-mini-prizma-gt-hdmini-104-s-minivekhoy-4-sektsii-po-30-sm-derzhatelem-urovnem-i-chekhlom",
    "name": "Мини-призма GT HDMINI 104 (с минивехой 4 секции по 30 см, держателем, уровнем и чехлом)",
    "brand": "GT",
    "categoryId": "geodetic-reflectors-prisms",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "7 490 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "с минивехой 4 секции по 30 см, держателем, уровнем и чехлом"
    },
    "image": "/catalog-media/gt/highres/hdmini104.webp",
    "images": [
      "/catalog-media/gt/highres/hdmini104.webp",
      "/catalog-media/gt/highres/hdmini104-2.webp",
      "/catalog-media/gt/highres/hdmini104-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-reflectors-prisms"
  },
  {
    "id": "geodetic-mini-prizma-gt-hdmini-108-s-minivekhoy-4-sektsii-po-30-sm-derzhatelem-urovnem-i-chekhlom",
    "name": "Мини-призма GT HDMINI 108 (с минивехой 4 секции по 30 см, держателем, уровнем и чехлом)",
    "brand": "GT",
    "categoryId": "geodetic-reflectors-prisms",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "9 900 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "с минивехой 4 секции по 30 см, держателем, уровнем и чехлом"
    },
    "image": "/catalog-media/gt/highres/hdmini108.webp",
    "images": [
      "/catalog-media/gt/highres/hdmini108.webp",
      "/catalog-media/gt/highres/hdmini108-2.webp",
      "/catalog-media/gt/highres/hdmini108-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-reflectors-prisms"
  },
  {
    "id": "geodetic-otrazhatel-gt-50kh50-plenochnyy-samokleyashchiysya-razmer-50kh50-mm",
    "name": "Отражатель GT 50Х50 (плёночный, самоклеящийся, размер 50х50 мм)",
    "brand": "GT",
    "categoryId": "geodetic-reflectors-prisms",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "250 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "плёночный, самоклеящийся, размер 50х50 мм"
    },
    "image": "/catalog-media/gt/highres/target50.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-reflectors-prisms"
  },
  {
    "id": "geodetic-otrazhatel-gt-100kh100-plenochnyy-samokleyashchiysya-razmer-100kh100-mm",
    "name": "Отражатель GT 100Х100 (плёночный, самоклеящийся, размер 100х100 мм)",
    "brand": "GT",
    "categoryId": "geodetic-reflectors-prisms",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "350 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "плёночный, самоклеящийся, размер 100х100 мм"
    },
    "image": "/catalog-media/gt/highres/target100.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-reflectors-prisms"
  },
  {
    "id": "geodetic-otrazhatel-gt-op50-new-plenochnyy-samokleyashchiysya-razmer-50-x-50-mm-24-shtuki-ili-25-x-25-mm-96-shtuk",
    "name": "Отражатель GT ОП50-NEW (плёночный, самоклеящийся, размер 50 x 50 мм — 24 штуки или 25 x 25 мм — 96 штук)",
    "brand": "GT",
    "categoryId": "geodetic-reflectors-prisms",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "1 950 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "плёночный, самоклеящийся, размер 50 x 50 мм — 24 штуки или 25 x 25 мм — 96 штук"
    },
    "image": "/catalog-media/gt/highres/op50new.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-reflectors-prisms"
  },
  {
    "id": "geodetic-bipod-gt-cls22-gm-2a-alyuminiy-teleskopicheskiy-fiksator-knopka-vysota-1-1-1-9-m",
    "name": "Бипод GT CLS22 (GM-2A) алюминий, телескопический, фиксатор кнопка, высота 1,1-1,9 м",
    "brand": "GT",
    "categoryId": "geodetic-bipods-tripods",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "5 990 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "GM-2A"
    },
    "image": "/catalog-media/gt/highres/bipod.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-bipods-tripods"
  },
  {
    "id": "geodetic-tripod-gt-cls33-gm-3a-alyuminiy-teleskopicheskiy-fiksator-knopka-vysota-1-1-1-9-m",
    "name": "Трипод GT CLS33 (GM-3A) алюминий, телескопический, фиксатор кнопка, высота 1,1-1,9 м",
    "brand": "GT",
    "categoryId": "geodetic-bipods-tripods",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "7 000 ₽",
    "description": "",
    "specs": {
      "Исполнение и параметры": "GM-3A"
    },
    "image": "/catalog-media/gt/highres/tripod.webp",
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-bipods-tripods"
  },
  {
    "id": "geodetic-tripod-gt-sjr10-alyuminiy-teleskopicheskiy-rezbovoy-zazhim-vysota-0-62-1-23-m",
    "name": "Трипод GT SJR10 алюминий, телескопический, резьбовой зажим, высота 0,62-1,23 м",
    "brand": "GT",
    "categoryId": "geodetic-bipods-tripods",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "4 500 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/sjr10.webp",
    "images": [
      "/catalog-media/gt/highres/sjr10.webp",
      "/catalog-media/gt/highres/sjr10-2.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-bipods-tripods"
  },
  {
    "id": "geodetic-dorozhnoe-koleso-gt-cll-400-koleso-rezinovoe-ruchka-skladnaya-alyuminievaya-dlina-okruzhnosti-1m-ves-2-5-kg",
    "name": "Дорожное колесо GT CLL-400, колесо резиновое, ручка складная, алюминиевая, длина окружности 1м, вес 2.5 кг",
    "brand": "GT",
    "categoryId": "geodetic-measuring-wheels",
    "inStock": false,
    "availabilityStatus": "unknown",
    "price": "6 500 ₽",
    "description": "",
    "specs": {},
    "image": "/catalog-media/gt/highres/wheel.webp",
    "images": [
      "/catalog-media/gt/highres/wheel.webp",
      "/catalog-media/gt/highres/wheel-2.webp",
      "/catalog-media/gt/highres/wheel-3.webp"
    ],
    "categoryPath": "geodetic-equipment/geodetic-accessories/geodetic-measuring-wheels"
  }
];
