// Seed the SQLite store with mock facade-materials data (R-Fasad).
// Run: npm run seed
import { DatabaseSync } from "node:sqlite";
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const DB_PATH = path.join(root, "data", "store.db");
mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec(readFileSync(path.join(root, "lib", "schema.sql"), "utf8"));

function slugify(input) {
  const map = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh",
    з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
    п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c",
    ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };
  return (
    input.toLowerCase().split("").map((c) => map[c] ?? c).join("")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "tovar"
  );
}

// Wipe existing data (fresh seed)
db.exec(`DELETE FROM order_items; DELETE FROM orders; DELETE FROM products; DELETE FROM categories;
         DELETE FROM sqlite_sequence WHERE name IN ('order_items','orders','products','categories');`);

const categories = [
  { name: "Вентилируемые фасады", icon: "facade", sort: 1, description: "Навесные вентилируемые фасадные системы под ключ: подсистема, утеплитель, облицовка." },
  { name: "Керамогранит", icon: "tile", sort: 2, description: "Фасадный керамогранит разных форматов и фактур для вентилируемых фасадов." },
  { name: "Композитные панели", icon: "panel", sort: 3, description: "Алюминиевые композитные панели (АКП, алюкобонд) с покрытием ПЭ и PVDF." },
  { name: "Фиброцементные панели", icon: "board", sort: 4, description: "Фиброцементные фасадные панели и сайдинг: прочные, негорючие, всепогодные." },
  { name: "Клинкерные термопанели", icon: "clinker", sort: 5, description: "Клинкерные термопанели и фасадная плитка — облицовка с утеплением в одном слое." },
  { name: "HPL панели", icon: "hpl", sort: 6, description: "Фасадные HPL-панели высокого давления: стойкие к УФ, влаге и механике." },
  { name: "Металлокассеты", icon: "cassette", sort: 7, description: "Фасадные металлокассеты и линеарные панели открытого и закрытого типа." },
  { name: "Подсистема и крепёж", icon: "bolt", sort: 8, description: "Алюминиевые и оцинкованные подсистемы, кронштейны, направляющие и крепёж." },
];

const catStmt = db.prepare(
  "INSERT INTO categories (slug, name, description, icon, sort) VALUES (?, ?, ?, ?, ?)",
);
const catId = {};
for (const c of categories) {
  const res = catStmt.run(slugify(c.name), c.name, c.description, c.icon, c.sort);
  catId[c.name] = Number(res.lastInsertRowid);
}

// price = whole tenge
const products = [
  // Вентилируемые фасады
  { cat: "Вентилируемые фасады", name: "Вентфасад под керамогранит, система под ключ", price: 14500, unit: "м²", stock: 5000, featured: 1, desc: "Навесная вентилируемая система: алюминиевая подсистема, утеплитель, облицовка керамогранитом. Цена за 1 м² фасада, расчёт под объект." },
  { cat: "Вентилируемые фасады", name: "Вентфасад под композит, система под ключ", price: 16800, unit: "м²", stock: 4200, featured: 1, desc: "Вентилируемый фасад с облицовкой композитными кассетами. Полный комплект с монтажными элементами и утеплением." },
  { cat: "Вентилируемые фасады", name: "Вентфасад под фиброцемент, система под ключ", price: 13200, unit: "м²", stock: 3800, featured: 0, desc: "Экономичная вентилируемая система с фиброцементными панелями. Негорючая облицовка, долгий срок службы." },
  { cat: "Вентилируемые фасады", name: "Цокольная фасадная система усиленная", price: 18900, unit: "м²", stock: 1600, featured: 0, desc: "Усиленная подсистема для цоколя и нижних этажей. Повышенная несущая способность, антикоррозийная защита." },

  // Керамогранит
  { cat: "Керамогранит", name: "Керамогранит фасадный 600×600×10 мм, серый", price: 5400, unit: "м²", stock: 2400, featured: 1, desc: "Матовый фасадный керамогранит 10 мм. Морозостойкий, низкое водопоглощение. Для навесных вентилируемых фасадов." },
  { cat: "Керамогранит", name: "Керамогранит 600×1200×10,5 мм, бетон", price: 7200, unit: "м²", stock: 1500, featured: 0, desc: "Крупноформатная плита под бетон. Современный лофт-фасад, ректифицированная кромка." },
  { cat: "Керамогранит", name: "Керамогранит 300×600×9 мм, графит", price: 4300, unit: "м²", stock: 3100, featured: 0, desc: "Универсальный формат для фасадов и цоколя. Глубокий графитовый оттенок, матовая поверхность." },
  { cat: "Керамогранит", name: "Керамогранит структурный 600×600, под камень", price: 6100, oldPrice: 6900, unit: "м²", stock: 980, featured: 0, desc: "Рельефная поверхность под натуральный камень. Противоскользящая фактура R11." },

  // Композитные панели
  { cat: "Композитные панели", name: "Композитная панель АКП 4 мм (ПЭ), белый", price: 4800, unit: "м²", stock: 3600, featured: 1, desc: "Алюминиевая композитная панель 4 мм с полиэфирным покрытием. Лёгкая, ровная, легко раскраивается." },
  { cat: "Композитные панели", name: "Композитная панель АКП 4 мм (PVDF), серебро", price: 6900, unit: "м²", stock: 2100, featured: 0, desc: "Покрытие PVDF повышенной стойкости к УФ и выгоранию. Гарантия цвета до 15 лет." },
  { cat: "Композитные панели", name: "Композитная панель АКП 3 мм, антрацит", price: 4200, unit: "м²", stock: 2800, featured: 0, desc: "Облегчённая панель 3 мм для интерьерных и фасадных решений. Цвет RAL 7016." },
  { cat: "Композитные панели", name: "Кассета из композита (раскрой по размеру)", price: 7800, unit: "м²", stock: 1200, featured: 0, desc: "Готовая фасадная кассета из АКП с загибами под подсистему. Изготовление по вашим размерам." },

  // Фиброцементные панели
  { cat: "Фиброцементные панели", name: "Фиброцементная панель 8 мм, под бетон", price: 3900, unit: "м²", stock: 2600, featured: 1, desc: "Панель 455×3030 мм под бетон. Негорючая, морозостойкая, не выгорает. Для вентфасадов." },
  { cat: "Фиброцементные панели", name: "Фиброцементная панель 14 мм, фактурная", price: 5600, unit: "м²", stock: 1400, featured: 0, desc: "Толстая фактурная панель с рельефом. Высокая ударопрочность, скрытый крепёж." },
  { cat: "Фиброцементные панели", name: "Фиброцементный сайдинг, под дерево", price: 3200, unit: "м²", stock: 3000, featured: 0, desc: "Сайдинг с текстурой дерева. Не гниёт, не горит, монтаж внахлёст." },
  { cat: "Фиброцементные панели", name: "Фиброцементная панель окрашенная, графит", price: 4700, oldPrice: 5300, unit: "м²", stock: 1700, featured: 0, desc: "Заводская окраска по всей толщине кромки. Готова к монтажу без дополнительной обработки." },

  // Клинкерные термопанели
  { cat: "Клинкерные термопанели", name: "Клинкерная термопанель 80 мм (ППУ), красный", price: 8400, unit: "м²", stock: 1300, featured: 1, desc: "Облицовка и утепление в одном слое: клинкерная плитка на пенополиуретане 80 мм. Тёплый фасад за один проход." },
  { cat: "Клинкерные термопанели", name: "Клинкерная термопанель 60 мм (ППС), коричневый", price: 6900, unit: "м²", stock: 1100, featured: 0, desc: "Термопанель на пенополистироле 60 мм. Лёгкий монтаж на клей и дюбель, ровные швы." },
  { cat: "Клинкерные термопанели", name: "Клинкерная плитка фасадная 240×71, бавария", price: 3600, unit: "м²", stock: 2200, featured: 0, desc: "Клинкерная плитка под баварскую кладку. Натуральный обжиг, стойкость к морозу и выцветанию." },
  { cat: "Клинкерные термопанели", name: "Угловой элемент клинкерной термопанели", price: 2100, unit: "шт", stock: 640, featured: 0, desc: "Готовый угловой элемент для аккуратного оформления внешних углов фасада." },

  // HPL панели
  { cat: "HPL панели", name: "HPL панель фасадная 6 мм, однотон", price: 9200, unit: "м²", stock: 1500, featured: 1, desc: "Панель высокого давления 6 мм. Стойкость к УФ, влаге, царапинам и граффити. Скрытый крепёж." },
  { cat: "HPL панели", name: "HPL панель 8 мм, под дерево", price: 11400, unit: "м²", stock: 900, featured: 0, desc: "Декор под натуральное дерево, толщина 8 мм. Для премиальных вентилируемых фасадов." },
  { cat: "HPL панели", name: "HPL панель 6 мм, металлик", price: 10100, oldPrice: 11200, unit: "м²", stock: 760, featured: 0, desc: "Эффект металлик с глубиной цвета. Не выгорает, легко моется." },
  { cat: "HPL панели", name: "HPL панель перфорированная 6 мм", price: 12800, unit: "м²", stock: 420, featured: 0, desc: "Перфорированная панель для экранов и декоративных фасадов. Перфорация по проекту." },

  // Металлокассеты
  { cat: "Металлокассеты", name: "Металлокассета фасадная 1,2 мм, кассетного типа", price: 5200, unit: "м²", stock: 1900, featured: 1, desc: "Стальная фасадная кассета с полимерным покрытием. Скрытый или открытый крепёж, цвет по RAL." },
  { cat: "Металлокассеты", name: "Линеарная панель закрытого типа, 0,7 мм", price: 3100, unit: "м²", stock: 2400, featured: 0, desc: "Реечная линеарная панель закрытого типа. Ровный фасад без видимого крепежа." },
  { cat: "Металлокассеты", name: "Линеарная панель открытого типа, 0,5 мм", price: 2700, unit: "м²", stock: 2800, featured: 0, desc: "Реечный фасад с открытым швом. Лёгкая, быстрый монтаж, любой цвет RAL." },
  { cat: "Металлокассеты", name: "Металлокассета перфорированная", price: 6400, unit: "м²", stock: 700, featured: 0, desc: "Перфорированная кассета для вентиляции и декора. Рисунок перфорации под заказ." },

  // Подсистема и крепёж
  { cat: "Подсистема и крепёж", name: "Подсистема алюминиевая под керамогранит", price: 2900, unit: "м²", stock: 5200, featured: 1, desc: "Комплект подсистемы на 1 м² фасада: кронштейны, направляющие, салазки. Алюминий, под керамогранит." },
  { cat: "Подсистема и крепёж", name: "Подсистема оцинкованная под композит", price: 1900, unit: "м²", stock: 4800, featured: 0, desc: "Оцинкованная подсистема на 1 м² под композитные кассеты. Экономичное решение для больших площадей." },
  { cat: "Подсистема и крепёж", name: "Кронштейн фасадный КР-150, оцинкованный", price: 320, unit: "шт", stock: 9000, featured: 0, desc: "Несущий и опорный кронштейн вылетом 150 мм. Оцинкованная сталь 2 мм." },
  { cat: "Подсистема и крепёж", name: "Заклёпка вытяжная 4×12, 500 шт", price: 2400, unit: "упак", stock: 1300, featured: 0, desc: "Вытяжные заклёпки для крепления композита и кассет. Упаковка 500 шт, окрашиваются под цвет панели." },
];

const prodStmt = db.prepare(
  `INSERT INTO products (sku, name, slug, category_id, price, old_price, unit, stock, image, description, featured)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);
let i = 1000;
for (const p of products) {
  i += 1;
  prodStmt.run(
    "ФС-" + i,
    p.name,
    slugify(p.name),
    catId[p.cat],
    p.price,
    p.oldPrice ?? null,
    p.unit,
    p.stock,
    "", // image empty -> branded SVG placeholder in UI
    p.desc,
    p.featured ?? 0,
  );
}

// A couple of sample orders so the admin isn't empty
const ord = db.prepare(
  "INSERT INTO orders (customer_name, phone, address, comment, status, total, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
);
const item = db.prepare(
  "INSERT INTO order_items (order_id, product_id, name, price, qty, unit) VALUES (?, ?, ?, ?, ?, ?)",
);
function makeOrder(name, phone, addr, comment, status, lines, daysAgo) {
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const created = new Date(Date.now() - daysAgo * 86400000)
    .toISOString().slice(0, 19).replace("T", " ");
  const res = ord.run(name, phone, addr, comment, status, total, created);
  const id = Number(res.lastInsertRowid);
  for (const l of lines) item.run(id, l.pid, l.name, l.price, l.qty, l.unit);
}

makeOrder("Айдар Нурланов", "+7 701 234 56 78", "г. Алматы, ул. Сатпаева 22", "Нужен расчёт по фасаду 320 м²", "new",
  [{ pid: 1001, name: "Вентфасад под керамогранит, система под ключ", price: 14500, qty: 320, unit: "м²" }], 0);

makeOrder("ТОО Astana Build", "+7 727 350 11 09", "г. Астана, пр. Кабанбай батыра 14", "Выставьте счёт на оплату по безналу", "processing",
  [{ pid: 1009, name: "Композитная панель АКП 4 мм (ПЭ), белый", price: 4800, qty: 540, unit: "м²" },
   { pid: 1032, name: "Заклёпка вытяжная 4×12, 500 шт", price: 2400, qty: 12, unit: "упак" }], 2);

makeOrder("Марина Ким", "+7 705 880 42 17", "г. Шымкент, ул. Байтурсынова 40", "Самовывоз со склада", "done",
  [{ pid: 1017, name: "Клинкерная термопанель 80 мм (ППУ), красный", price: 8400, qty: 145, unit: "м²" },
   { pid: 1020, name: "Угловой элемент клинкерной термопанели", price: 2100, qty: 28, unit: "шт" }], 6);

const counts = db.prepare("SELECT (SELECT COUNT(*) FROM categories) c, (SELECT COUNT(*) FROM products) p, (SELECT COUNT(*) FROM orders) o").get();
console.log(`✅ Seed готов: ${counts.c} категорий, ${counts.p} товаров, ${counts.o} заказа.`);
console.log(`   База: ${DB_PATH}`);
db.close();
