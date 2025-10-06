import React, { useEffect, useMemo, useState } from 'react'

const TELEGRAM_BOT_TOKEN = '7792329388:AAGN8ZoVdPndr4sGVShgI6cwKQSedYrYBYE'
const TELEGRAM_CHAT_ID = '429408254'

const families = { /* shortened at runtime; will be filled from window.HTML source later if needed */ }

// Full data copied from user's HTML
const fullFamilies = {
  babushka_valya: { name: 'Бабушка Валя', members: [ { name: 'Бабушка Валя', category: 'прабабушка' } ] },
  lena_onichenko: { name: 'Лена Онищенко', members: [ { name: 'Лена Онищенко', category: 'взрослый' } ] },
  sonya_utesheva: { name: 'Соня Утешева', members: [ { name: 'Соня Утешева', category: 'взрослый' } ] },
  yulia: { name: 'Юля', members: [ { name: 'Юля', category: 'взрослый' } ] },
  glotovy: { name: 'Семья Глотовых', members: [ { name: 'Бабушка Ира', category: 'взрослый' }, { name: 'Дедушка Дима', category: 'взрослый' } ] },
  tanya: { name: 'Семья Тани', members: [ { name: 'Бабушка Света', category: 'взрослый' }, { name: 'Майя', category: 'взрослый' }, { name: 'Дима', category: 'дети' } ] },
  stepanovy: { name: 'Семья Степановых', members: [ { name: 'Виталик', category: 'взрослый' }, { name: 'Инна', category: 'взрослый' }, { name: 'Соня', category: 'дети' }, { name: 'Бабушка Ира', category: 'прабабушка' } ] },
  malyshevy: { name: 'Семья Малышевых', members: [ { name: 'Денис', category: 'взрослый' }, { name: 'Алина', category: 'взрослый' } ] },
  cheshevy: { name: 'Семья Чешевых', members: [ { name: 'Гоша', category: 'взрослый' }, { name: 'Ира', category: 'взрослый' } ] },
  gavrikovy: { name: 'Семья Гавриковых', members: [ { name: 'Денис', category: 'взрослый' }, { name: 'Маша', category: 'взрослый' } ] },
  morgulis: { name: 'Семья Моргулис', members: [ { name: 'Слава', category: 'взрослый' }, { name: 'Лиза', category: 'взрослый' }, { name: 'Настя', category: 'дети' }, { name: 'Вика', category: 'дети' } ] },
  derevyannyh: { name: 'Семья Деревянных', members: [ { name: 'Никита', category: 'взрослый' }, { name: 'Алиса', category: 'взрослый' }, { name: 'Филипп', category: 'дети' }, { name: 'Стефан', category: 'дети' }, { name: 'Соня', category: 'дети' }, { name: 'Анита', category: 'дети' } ] },
  zalesskie: { name: 'Семья Залесских', members: [ { name: 'Таня', category: 'взрослый' }, { name: 'Миша', category: 'взрослый' }, { name: 'Аня', category: 'дети' } ] },
  tolstikovy: { name: 'Семья Толстиковых', members: [ { name: 'Алина', category: 'взрослый' }, { name: 'Леша', category: 'взрослый' } ] }
}

function slugifyName(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9\u0400-\u04FF]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const menuData = {
  "pizza": {
      "name": "Пицца 33 см",
      "items": [
          { "name": "Маргарита", "description": "томатный соус, фермерская моцарелла, базилик, оливковое масло" },
          { "name": "Пепперони", "description": "томатный соус, моцарелла, колбаски пепперони" },
          { "name": "Мясная барбекю", "description": "ветчина, пепперони, бекон, шампиньоны, лук красный, соус томатный, моцарелла" },
          { "name": "Ветчина с грибами", "description": "сливочный соус, ветчина, шампиньоны, моцарелла" },
          { "name": "Груша с горгонзолой", "description": "сливочный соус, моцарелла, фламбированная груша, сыр горгонзола" },
          { "name": "Карбонара", "description": "сливочный соус, моцарелла, пармезан, бекон, желток" },
          { "name": "4 сыра", "description": "сливочный соус, моцарелла, чеддер, дор блю, пармезан" },
          { "name": "Цезарь", "description": "сливочный соус, соус цезарь, куриное филе, черри, пармезан, романо" },
          { "name": "Фермерская", "description": "томатный соус, бекон, охотничьи колбаски, куриное филе, сыр моцарелла" },
          { "name": "Монтанара", "description": "сливочный соус, куриное филе, шампиньоны, сыр моцарелла" },
          { "name": "Тунец с вялеными томатами", "description": "красный соус, тунец консервированный, красный лук, моцарелла, зеленый лук" },
          { "name": "Гавайская", "description": "сливочный соус, моцарелла, куриное филе, ананасы, соус барбекю" },
          { "name": "Баварская", "description": "красный соус, моцарелла, бекон, охотничьи колбаски, халапеньо, кориншоны, орегано" },
          { "name": "Вяленные томаты и страчателла", "description": "красный соус, моцарелла, руккола, вяленные томаты, страчателла" }
      ]
  },
  "premium_pizza": {
      "name": "Премиум пицца",
      "items": [
          { "name": "Мортаделла и страчателла", "description": "сливочный соус, руккола, моцарелла, страчателла, мортаделла, фисташки" },
          { "name": "Креветки с рукколой", "description": "сливочный соус, моцарелла, креветки, руккола, черри, пармезан, крем-бальзамик" },
          { "name": "Аврора", "description": "соус сливочный, моцарелла, креветки, лосось, руккола, черри, крем-бальзамик, пармезан" },
          { "name": "Пармская", "description": "соус томатный, моцарелла, пармская ветчина, руккола, черри, пармезан, крем-бальзамик" },
          { "name": "Том Ям", "description": "соус том ям, мидии, креветки, кальмар, черри, шампиньоны, кинза, сыр моцарелла" }
      ]
  },
  "salads": {
      "name": "Салаты",
      "items": [
          { "name": "Цезарь с курицей", "description": "куриное филе, романо, пармезан, гренки, черри, соус цезарь" },
          { "name": "Цезарь с креветками", "description": "тигровые креветки, романо, пармезан, гренки, черри, соус цезарь" },
          { "name": "Зеленый салат с печенью трески", "description": "романс, соус лесов, соус бальзами, сыр дроблю, перепелиное яйцо, печень трески" },
          { "name": "С хрустящими баллажанами", "description": "романс, бальзами, авокадо, соус свит чили, киша, томаты" },
          { "name": "Капраев", "description": "томат, соус лесов, фермерская моцарелла, крем-бальзами, пармезан, медровый орех" },
          { "name": "Овощной", "description": "огурец, томаты, болгарский перец, руккола, редис, масло оливковое" },
          { "name": "Салат с пармой и рукколой", "description": "парма, руккола, черри, масло оливковое, пармезан, крем-бальзами" },
          { "name": "Греческий салат с утиной грудкой", "description": "романс, утиная грудка, сыр бега, апельсин, грецкий орех, соус бальзами, крем-бальзами" },
          { "name": "Салат с креветками, авокадо и манго", "description": "креветки, авокадо, манго, руккола, прямой соус, соус лесов, перепелиное яйцо, пармезан" }
      ]
  },
  "appetizers": {
      "name": "Закуски",
      "items": [
          { "name": "Сырные палочки", "description": "сыр моцарелла, сыр пармезан, соус блюзия" },
          { "name": "Фокачча с чесноком/пармезаном", "description": "итальянская лепешка с чесноком или пармезаном" },
          { "name": "Тост с лососем", "description": "тост, творческий сад, авокадо, лосось с/с, оливковое масло, крем-бальзами" },
          { "name": "Тост с томатами", "description": "тост, томаты коньякос, соус лесов, фермерская моцарелла" },
          { "name": "Куриные крылья баффало", "description": "куриные крылья, соус баффало, картофель фри, мунику" },
          { "name": "Кольца кальмара с соусом блюзия", "description": "хрустящие кольца кальмара с соусом блюзия" },
          { "name": "Тар-Тар из говядины", "description": "нежный тар-тар из говядины" }
      ]
  },
  "soups": {
      "name": "Супы",
      "items": [
          { "name": "Тыквенный крем-суп с креветками", "description": "тыква, лук, морковь, сливки, креветки, масло оливковое, грекин" },
          { "name": "Куриный бульон", "description": "куриный бульон, картофель, морковь, куриное филе, перепелиное яйцо, зелень, грекин" },
          { "name": "Борщ со сметаной", "description": "свекла, лук, морковь, капуста, картофель, говядина, сметана, бородавский тост" },
          { "name": "Солянка сборная мясная со сметаной", "description": "бенок, колбасы овощницы, ветчина, соленые огурцы, лимон, лук, сливки, маслины, тост" },
          { "name": "Том Ям", "description": "мидии, креветки, кальмар, шампиньоны, декоративные, имбирь, чеснок, молодой чили, паста том ям, кокосовое молоко, рис, лайм, киша" }
      ]
  },
  "pasta": {
      "name": "Паста",
      "items": [
          { "name": "Спагетти Карбонара", "description": "бенок, синевик, пармезан, яйцо, черный перец" },
          { "name": "Спагетти Болоньезе", "description": "соус болоньезе, пармезан" },
          { "name": "Фунги (грибная)", "description": "шампиньоны, сливки, пармезан, репчатый лук, пакета фетучини" },
          { "name": "С лососем и брокколи", "description": "паста фетучини, сливки, лосось, брокколи, пармезан" },
          { "name": "С креветками и чужими", "description": "паста фетучини, креветки тигровые, сливки, соус блюз, чужими, пармезан" },
          { "name": "С песто и томатами", "description": "томаты коньякос, соус лесов, пармезан, медровый орех, паста фетучини" },
          { "name": "Лазанья", "description": "блон, бедра горячей, лук, морковь, скальдера, толсты, пелатин, соус бешмянель, сыр моцарелла" },
          { "name": "Папаралле с телятиной и грибами", "description": "папаралле, телятина, грибы, соус делились, пармезан, зелень" }
      ]
  },
  "meat": {
      "name": "Мясные блюда",
      "items": [
          { "name": "Свинные ребрышки с печеным картофелем", "description": "ребрышки, запеченный картофель, соус делились, соус баффало, зелень" },
          { "name": "Медальоны из свиной вырезки под соусом бешмель", "description": "вырезки из свинины, бальзами, томаты, соус бешмель, моцарелла, картофель бейби, томатный соус" },
          { "name": "Толчком щечки с картофельным пюре и луком", "description": "толчком щечки, картофельное пюре, лук фон, соус делились" },
          { "name": "Котлетка по-киевски с картофелем пай и овощной сальсой", "description": "куриное филе, зеленое масло, панировка, картофель, сливочный соус с грибами, томаты, красный лук, зелень" },
          { "name": "Свинина по-тайски", "description": "свинина, перец болгарский, чужими, лук красный, морковь, соус свит чили, мунику" },
          { "name": "Бургер с карбонадной говядиной", "description": "бифштекс, булочка бронола, сыр чеддар, романо, томаты, соус костейный, коричневый, картофель фон, кетчуп" },
          { "name": "Стейк Нью-Йорк", "description": "премиальный стейк Нью-Йорк" },
          { "name": "Бифштекс с яйцом", "description": "бифштекс из карбонадной говядины, яйцо, картофель депрессиона, руккола, черри" },
          { "name": "Куриный шашлык", "description": "куриное филе, картофель фон, соус барбекю" }
      ]
  },
  "seafood": {
      "name": "Блюда из морепродуктов",
      "items": [
          { "name": "Жареные креветки тумаковые", "description": "тигровые креветки, соус свит чили, апельсин, лайм, соус тумаковое" },
          { "name": "Стейк из лосося с соусом манго и красной икрой", "description": "стейк из лосося с соусом манго и красной икрой" },
          { "name": "Мидии в соусе том ям/блюжка", "description": "свежие мидии в соусе том ям или блюжка" }
      ]
  },
  "garnishes": {
      "name": "Гарниры",
      "items": [
          { "name": "Картофель фри/по-деревенски", "description": "хрустящий картофель фри или по-деревенски" },
          { "name": "Картофельное пюре", "description": "нежное картофельное пюре" },
          { "name": "Рис", "description": "отварной рис" },
          { "name": "Овощи гриль/на пару", "description": "свежие овощи гриль или на пару" },
          { "name": "Греча на сливочном масле", "description": "гречневая каша на сливочном масле" }
      ]
  },
  "breakfast": {
      "name": "Завтрак",
      "items": [
          { "name": "Сырники", "description": "сырники со сметаной/вишневым джемом" },
          { "name": "Глазунья с беконом", "description": "яичница-глазунья с хрустящим беконом" },
          { "name": "Каша овсяная", "description": "нежная овсяная каша" },
          { "name": "Сэндвич с ветчиной и сыром", "description": "тостовый хлеб, ветчина, чеддар, томаты, огурец, яйцо" },
          { "name": "Омлет с моцареллой и томатами", "description": "пушистый омлет с моцареллой и томатами" },
          { "name": "Драники с лососем", "description": "драники из картофеля, лосось с/с, сметана" }
      ]
  },
  "kids": {
      "name": "Детское меню",
      "items": [
          { "name": "Куриный бульон", "description": "куриное филе, картофель, морковь, яйцо перепелиное, зелень" },
          { "name": "Наггетсы", "description": "куриные наггетсы с соусом" },
          { "name": "Паста улитка", "description": "паста фетучини, сосиска, яйцо перепелиное, масло сливочное" },
          { "name": "Макарошки с сыром", "description": "макароны с сырным соусом" },
          { "name": "Куриные котлетки с картофельным пюре", "description": "нежные куриные котлетки с картофельным пюре" },
          { "name": "Золотая рыбка", "description": "лосось, огурец, рис" },
          { "name": "Пельмешки со сметаной", "description": "пельмени со сметаной" },
          { "name": "Овощные палочки", "description": "морковь, болгарский перец, огурец, скальдера, сметана" }
      ]
  },
  "drinks": {
      "name": "Напитки",
      "items": [
          { "name": "Эспрессо", "description": "35 мл классический эспрессо" },
          { "name": "Американо", "description": "200/300 мл черный кофе" },
          { "name": "Капучино", "description": "250/300/400 мл капучино с молочной пенкой" },
          { "name": "Латте", "description": "300/400 мл латте с нежной молочной пеной" },
          { "name": "Раф", "description": "350 мл раф кофе со вкусами" },
          { "name": "Матча", "description": "300 мл матча латте зеленый/голубой/розовый" },
          { "name": "Айс латте", "description": "освежающий холодный латте" },
          { "name": "Эспрессо тоник", "description": "эспрессо с тоником" },
          { "name": "Бамбл", "description": "кофейный напиток на соке/на фреше" },
          { "name": "Чай листовой", "description": "850 мл листовой чай различных сортов" },
          { "name": "Чай травяной", "description": "травяной чай с различными добавками" },
          { "name": "Какао", "description": "200/300 мл какао с маршмеллоу или без сахара" },
          { "name": "Морс", "description": "250 мл/1 литр ягодный морс" },
          { "name": "Милкшейк", "description": "300 мл молочный коктейль в ассортименте" },
          { "name": "Лимонад", "description": "300 мл/1 л лимонад лесные ягоды/цитрусовый/вишневый" },
          { "name": "Фреш", "description": "свежевыжатый сок: яблочный, апельсиновый, грейпфрутовый, морковный, сельдереевый, грушевый" },
          { "name": "Авторский кофе", "description": "латте раффолло, розовый капучино, латте малиновая карамель, латте соленая карамель" },
          { "name": "Фруктовый чай", "description": "550 мл манго-облепиха, имбирь-лимон, малина-саган-дайля, смородина-наан-чай" }
      ]
  },
  "bar": {
      "name": "Барное меню",
      "items": [
          { "name": "Белое вино", "description": "Рислинг Дримз п/сух, Кокур белый сух, Мускат п/сл" },
          { "name": "Красное вино", "description": "Пино Нуар п/сл, Саперави Инкерман сух" },
          { "name": "Игристое", "description": "Проссеко, Шато Тамань брют, Шато Тамань п/сл, Шато Тамань брют розовое" },
          { "name": "Коньяк", "description": "Гранд Ереван 5 звезд, Лезгинка выдержанный КВ" },
          { "name": "Ликер", "description": "Кампари, Ягермайстер, Лимончелло, Кофейный Нива, Бейлис" },
          { "name": "Ром", "description": "Капитан Морган Уайт, Капитан Морган Бляк" },
          { "name": "Виски", "description": "Джемесон, Баллантайн Файнест, Чивас Ригал 12 лет" },
          { "name": "Вермут", "description": "Мартини Россо, Мартини Бланко" },
          { "name": "Водка", "description": "Онегин, Монблан" },
          { "name": "Текила", "description": "Ольмека Сильвер, Ольмека Голд" },
          { "name": "Джин", "description": "Бридж Парк, Гордон Лондонский сух" },
          { "name": "Коктейли", "description": "Куба Либре, Лонг Айленд, Маргарита, Мартини Фиеро Тоник, Мохито, Негрони, Апероль шприц и другие" }
      ]
  }
};

function useQueryFamily() {
  return useMemo(() => {
    const params = new URLSearchParams(window.location.search)
    const id = params.get('family') || 'glotovy'
    return fullFamilies[id] || fullFamilies['glotovy']
  }, [])
}

export default function App() {
  const currentFamily = useQueryFamily()
  const [willAttend, setWillAttend] = useState(null)
  const [locations, setLocations] = useState({ joki: false, cafe: false })
  const [menu, setMenu] = useState({})
  const [activeMemberId, setActiveMemberId] = useState(null)

  useEffect(() => {
    const initial = {}
    currentFamily.members.forEach((m, idx) => {
      initial[m.name] = {}
      Object.keys(menuData).forEach(cat => {
        if (cat === 'bar' && m.category === 'дети') return
        initial[m.name][cat] = {}
        menuData[cat].items.forEach(item => {
          initial[m.name][cat][item.name] = 0
        })
      })
      if (idx === 0) {
        setActiveMemberId(slugifyName(m.name))
      }
    })
    setMenu(initial)
  }, [currentFamily])

  function toggleLocation(key) {
    setLocations(prev => ({ ...prev, [key]: !prev[key] }))
  }

  function updateQuantity(memberName, categoryKey, itemName, delta) {
    setMenu(prev => {
      const next = { ...prev }
      const current = next[memberName][categoryKey][itemName] || 0
      next[memberName] = { ...next[memberName] }
      next[memberName][categoryKey] = { ...next[memberName][categoryKey] }
      next[memberName][categoryKey][itemName] = Math.max(0, current + delta)
      return next
    })
  }

  function sendToTelegram(message) {
    fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: message })
    }).catch(() => {})
  }

  function onSubmit() {
    let message = `Новый ответ на приглашение на День Рождения Тихона!\n\n`
    message += `Семья: ${currentFamily.name}\n\n`
    message += `Будет присутствовать: ${willAttend === 'yes' ? 'Да' : 'Нет'}\n`
    if (willAttend === 'yes') {
      message += `Выбранные места:\n`
      if (locations.joki) message += `- Joki Joya (15:00)\n`
      if (locations.cafe) message += `- Семейное кафе (18:00)\n`
      if (locations.cafe) {
        message += `\nВыбранные блюда:\n`
        Object.keys(menu).forEach(memberName => {
          const member = currentFamily.members.find(m => m.name === memberName)
          message += `\n${memberName} (${member.category}):\n`
          let has = false
          Object.keys(menu[memberName]).forEach(cat => {
            Object.keys(menu[memberName][cat]).forEach(item => {
              const qty = menu[memberName][cat][item]
              if (qty > 0) {
                has = true
                message += `  - ${item}: ${qty} порций\n`
              }
            })
          })
          if (!has) message += `  (пока не выбрано)\n`
        })
      }
    }
    sendToTelegram(message)
    alert('Спасибо! Ваш ответ отправлен организаторам.')
  }

  return (
    <div className="container">
      <header>
        <div className="spider-logo" />
        <h1>Приглашение на День Рождения Тихона!</h1>
        <p>Тихону исполняется 3 года! Присоединяйтесь к нашему празднованию!</p>
      </header>

      <section className="birthday-info">
        <h2>Информация о мероприятии</h2>
        <div className="info-grid">
          <div className="info-card">
            <h3>Дата и время</h3>
            <p>8 ноября</p>
            <p>Joki Joya: с 15:00</p>
            <p>Кафе: с 18:00</p>
          </div>
          <div className="info-card">
            <h3>Места проведения</h3>
            <p>Joki Joya: Новоясеневский просп., 1 (ТЦ Спектр, этаж 3)</p>
            <p>Семейное кафе: ул. Эдварда Грига, 5, ЖК Скандинавия</p>
          </div>
        </div>
      </section>

      <section className="family-section" id="familySection">
        <h2>{currentFamily.name}</h2>
        <div className="family-members">
          {currentFamily.members.map(m => (
            <div key={m.name} className="family-member">
              <span className="member-name">{m.name}</span>
              <span className="member-category">{m.category}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="survey-section">
        <h2>Опрос для гостей</h2>
        <div className="question" id="question1">
          <h3>1. Будете ли вы присутствовать на празднике?</h3>
          <div className="options">
            <button className={`option-btn ${willAttend === 'yes' ? 'selected' : ''}`} onClick={() => setWillAttend('yes')}>Да, обязательно!</button>
            <button className={`option-btn ${willAttend === 'no' ? 'selected' : ''}`} onClick={() => setWillAttend('no')}>К сожалению, нет</button>
          </div>
        </div>
      </section>

      {willAttend === 'yes' && (
        <section className="location-section" id="locationSection" style={{ display: 'block' }}>
          <h2>Где вы будете присутствовать?</h2>
          <p>Вы можете выбрать одно или оба места:</p>
          <div className="location-options">
            <div className={`location-card ${locations.joki ? 'selected' : ''}`} onClick={() => toggleLocation('joki')}>
              <h3>Joki Joya (15:00)</h3>
              <p>Детская игровая зона</p>
              <p>Новоясеневский просп., 1 (ТЦ Спектр, этаж 3)</p>
            </div>
            <div className={`location-card ${locations.cafe ? 'selected' : ''}`} onClick={() => toggleLocation('cafe')}>
              <h3>Семейное кафе (18:00)</h3>
              <p>Ужин и праздничный торт</p>
              <p>ул. Эдварда Грига, 5, ЖК Скандинавия</p>
            </div>
          </div>
        </section>
      )}

      {willAttend === 'yes' && locations.cafe && (
        <section className="menu-section" id="menuSection" style={{ display: 'block' }}>
          <h2>Выбор меню для кафе</h2>
          <div className="member-tabs" id="memberTabs">
            {currentFamily.members.map((m) => {
              const memberId = slugifyName(m.name)
              return (
                <div
                  key={m.name}
                  className={`member-tab ${activeMemberId === memberId ? 'active' : ''}`}
                  onClick={() => setActiveMemberId(memberId)}
                >
                  {m.name}
                </div>
              )
            })}
          </div>
          <div id="memberMenus">
            {currentFamily.members.map((m) => {
              const memberId = slugifyName(m.name)
              return (
                <div
                  key={m.name}
                  className={`member-menu ${activeMemberId === memberId ? 'active' : ''}`}
                  id={`menu-${memberId}`}
                >
                  {Object.keys(menuData).map(categoryKey => {
                    if (categoryKey === 'bar' && m.category === 'дети') return null
                    const category = menuData[categoryKey]
                    return (
                      <div key={categoryKey} className="menu-category">
                        <h3>{category.name}</h3>
                        {category.items.map(item => (
                          <div key={item.name} className="menu-item">
                            <div className="dish-info">
                              <span className="dish-name">{item.name}</span>
                              <span className="dish-description">{item.description}</span>
                            </div>
                            <div className="dish-controls">
                              <div className="quantity-btn minus" onClick={() => updateQuantity(m.name, categoryKey, item.name, -1)}>-</div>
                              <div className="quantity-display">
                                {menu?.[m.name]?.[categoryKey]?.[item.name] ?? 0}
                              </div>
                              <div className="quantity-btn plus" onClick={() => updateQuantity(m.name, categoryKey, item.name, 1)}>+</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {willAttend === 'no' && (
        <section className="sorry-message" id="sorryMessage" style={{ display: 'block' }}>
          <h2>Очень жаль!</h2>
          <p>Очень жаль, что вы не сможете присоединиться к нам!</p>
        </section>
      )}

      {willAttend !== null && (
        <button className="submit-btn" id="submitBtn" onClick={onSubmit}>Отправить ответ</button>
      )}

      <footer>
        <p>С любовью, семья Тихона ❤️</p>
      </footer>
    </div>
  )
}



