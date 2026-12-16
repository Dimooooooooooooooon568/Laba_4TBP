import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API = 'https://www.themealdb.com/api/json/v1/1/';
const API_TIMEOUT = 8000;

export const UA_TO_EN = {
  'курк': 'chicken', 'кури': 'chicken', 'яловичин': 'beef', 'свинин': 'pork', 'баранин': 'lamb',
  'риб': 'fish', 'лосос': 'salmon', 'креветк': 'prawn', 'тунц': 'tuna', 'морепродукт': 'seafood',
  'помідор': 'tomato', 'томат': 'tomato', 'цибул': 'onion', 'часник': 'garlic', 'сир': 'cheese',
  'яйц': 'egg', 'яєц': 'egg', 'молок': 'milk', 'масл': 'butter', 'вершк': 'cream', 'йогурт': 'yogurt',
  'картопл': 'potato', 'морк': 'carrot', 'гриб': 'mushroom', 'шпинат': 'spinach', 'квасол': 'beans',
  'сочевиц': 'lentils', 'перец': 'pepper', 'перц': 'pepper', 'рис': 'rice', 'спагет': 'spaghetti',
  'макарон': 'pasta', 'паст': 'pasta', 'піц': 'pizza', 'суп': 'soup', 'салат': 'salad', 'пиріг': 'pie',
  'торт': 'cake', 'десерт': 'dessert', 'шоколад': 'chocolate', 'яблук': 'apple', 'лимон': 'lemon',
  'банан': 'banana', 'борошн': 'flour', 'цукор': 'sugar', 'сіль': 'salt', 'оливк': 'olive',
  'стейк': 'steak', 'бургер': 'burger', 'млинц': 'pancake', 'вареник': 'dumpling', 'пельмен': 'dumpling',
};

const STOP = ['з', 'із', 'зі', 'та', 'і', 'й', 'на', 'у', 'в', 'по', 'для'];

export const toEnglish = (text = '') =>
  text
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w && !STOP.includes(w))
    .map((word) => {
      const stem = Object.keys(UA_TO_EN).find((k) => word.startsWith(k));
      return stem ? UA_TO_EN[stem] : word;
    })
    .join(' ');

const trCache = new Map();

async function translateChunk(text, from, to) {
  try {
    const r = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=${from}&tl=${to}&q=${encodeURIComponent(text)}`
    );
    if (!r.ok) throw new Error('google');
    const d = await r.json();
    return d[0].map((x) => x[0]).join('');
  } catch {
    const r = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`
    );
    const d = await r.json();
    if (!d.responseData?.translatedText) throw new Error('translate');
    return d.responseData.translatedText;
  }
}

function splitForTranslate(text, max = 450) {
  const chunks = [];
  let cur = '';
  text.split('\n').forEach((line) => {
    if ((cur + '\n' + line).length > max && cur) {
      chunks.push(cur);
      cur = line;
    } else {
      cur = cur ? cur + '\n' + line : line;
    }
  });
  if (cur) chunks.push(cur);
  return chunks.flatMap((c) =>
    c.length <= max ? [c] : c.match(new RegExp(`.{1,${max}}(\\s|$)`, 'gs')) || [c]
  );
}

export async function translateText(text, from, to) {
  if (!text || !text.trim()) return text;
  const key = `${from}:${to}:${text}`;
  if (trCache.has(key)) return trCache.get(key);
  const parts = await Promise.all(splitForTranslate(text).map((c) => translateChunk(c, from, to)));
  const res = parts.join('\n');
  trCache.set(key, res);
  return res;
}

const hasCyrillic = (t) => /[а-яіїєґ]/i.test(t);

async function smartQuery(text) {
  const quick = toEnglish(text);
  if (!hasCyrillic(quick)) return quick;
  try {
    return (await translateText(text, 'uk', 'en')).toLowerCase().trim();
  } catch {
    return quick;
  }
}

const COLORS = ['#f4a259', '#e9c46a', '#e76f51', '#8ab17d', '#f28482', '#84a59d'];
const art = (emoji, i) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="${COLORS[i % COLORS.length]}"/>
      <circle cx="200" cy="205" r="150" fill="#fff" opacity=".95"/>
      <circle cx="200" cy="205" r="115" fill="none" stroke="#e5e5e5" stroke-width="6"/>
      <text x="200" y="258" font-size="150" text-anchor="middle">${emoji}</text>
    </svg>`
  );

let demoIndex = 0;
const mk = (id, name, cat, area, emoji, ings, text) => {
  const m = {
    idMeal: id,
    strMeal: name,
    strCategory: cat,
    strArea: area,
    strMealThumb: art(emoji, demoIndex++),
    emoji,
    strInstructions: text,
    strYoutube: '',
  };
  ings.forEach(([n, q], i) => {
    m[`strIngredient${i + 1}`] = n;
    m[`strMeasure${i + 1}`] = q;
  });
  return m;
};

export const DEMO = [
  mk('d1', 'Chicken Handi', 'Chicken', 'Indian', '🍗',
    [['Курячі стегна', '1 кг'], ['Цибуля', '2 шт'], ['Йогурт', '200 г'], ['Часник', '4 зубчики'], ['Гарам масала', '2 ч. л.']],
    'Замаринуйте курку в йогурті зі спеціями на 30 хвилин.\nОбсмажте цибулю з часником до золотистого кольору.\nДодайте курку та тушкуйте під кришкою 30 хвилин.'),
  mk('d2', 'Spaghetti alla Carbonara', 'Pasta', 'Italian', '🍝',
    [['Спагеті', '400 г'], ['Гуанчале або бекон', '150 г'], ['Яєчні жовтки', '4 шт'], ['Пекоріно', '50 г'], ['Чорний перець', 'за смаком']],
    'Відваріть спагеті до стану аль денте.\nОбсмажте бекон до хрусткості.\nЗмішайте жовтки із сиром, з’єднайте з гарячою пастою та беконом.'),
  mk('d3', 'Beef and Mustard Pie', 'Beef', 'British', '🥧',
    [['Яловичина', '1 кг'], ['Цибуля', '2 шт'], ['Гірчиця', '2 ст. л.'], ['Бульйон', '400 мл'], ['Листкове тісто', '1 пласт']],
    'Обсмажте м’ясо з цибулею, залийте бульйоном і гірчицею.\nТушкуйте 1,5 години.\nНакрийте тістом і випікайте 25 хвилин при 200°C.'),
  mk('d4', 'Salmon Prawn Risotto', 'Seafood', 'Italian', '🍤',
    [['Рис арборіо', '300 г'], ['Лосось', '250 г'], ['Креветки', '200 г'], ['Біле вино', '100 мл'], ['Бульйон', '1 л']],
    'Обсмажте рис з цибулею, влийте вино.\nПоступово додавайте бульйон, помішуючи 18 хвилин.\nДодайте рибу та креветки за 5 хвилин до готовності.'),
  mk('d5', 'Apple Frangipan Tart', 'Dessert', 'British', '🍎',
    [['Яблука', '4 шт'], ['Мигдальне борошно', '100 г'], ['Масло', '100 г'], ['Цукор', '100 г'], ['Яйця', '2 шт']],
    'Змішайте масло, цукор, яйця та мигдальне борошно.\nВикладіть крем на основу з тіста, зверху — скибочки яблук.\nВипікайте 40 хвилин при 180°C.'),
  mk('d6', 'Spicy Arrabiata Penne', 'Vegetarian', 'Italian', '🌶️',
    [['Пенне', '300 г'], ['Томати', '400 г'], ['Часник', '3 зубчики'], ['Чилі', '1 шт'], ['Оливкова олія', '3 ст. л.']],
    'Обсмажте часник і чилі в олії.\nДодайте томати та тушкуйте 15 хвилин.\nЗмішайте з відвареною пастою.'),
];

const ingNames = (m) => {
  const a = [];
  for (let i = 1; i <= 20; i++) if (m[`strIngredient${i}`]) a.push(m[`strIngredient${i}`]);
  return a;
};

function searchDemo({ text, query, mode, category, areaName }) {
  if (!text && !category && !areaName) return DEMO;
  const terms = [text, query || text].map((x) => x.toLowerCase()).filter(Boolean);
  return DEMO.filter(
    (m) =>
      (!category || m.strCategory === category) &&
      (!areaName || m.strArea === areaName) &&
      (!terms.length ||
        (mode === 'ingredient'
          ? ingNames(m).some((i) => terms.some((t) => i.toLowerCase().includes(t)))
          : terms.some((t) => m.strMeal.toLowerCase().includes(t))))
  );
}

async function api(path) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), API_TIMEOUT);
  try {
    const res = await fetch(API + path, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`Помилка сервера: ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function searchOnline({ query, mode, category, areaName }) {
  if (query) {
    const data =
      mode === 'ingredient'
        ? await api(`filter.php?i=${encodeURIComponent(query.replace(/\s+/g, '_'))}`)
        : await api(`search.php?s=${encodeURIComponent(query)}`);
    let meals = data.meals || [];
    if (mode === 'name') {
      if (category) meals = meals.filter((m) => m.strCategory === category);
      if (areaName) meals = meals.filter((m) => m.strArea === areaName);
    }
    return meals;
  }
  if (category) return (await api(`filter.php?c=${encodeURIComponent(category)}`)).meals || [];
  if (areaName) return (await api(`filter.php?a=${encodeURIComponent(areaName)}`)).meals || [];

  const list = await Promise.all(
    Array.from({ length: 8 }, async () => {
      const d = await api('random.php');
      return d.meals && d.meals[0];
    })
  );
  const unique = new Map();
  list.forEach((m) => m && unique.set(m.idMeal, m));
  return [...unique.values()];
}

export const fetchMeals = createAsyncThunk(
  'meals/fetchMeals',
  async (filters, { rejectWithValue }) => {
    const prepared = { ...filters };
    if (prepared.text) {
      prepared.query = await smartQuery(prepared.text);
    }
    try {
      const meals = await searchOnline(prepared);
      return {
        meals,
        offline: false,
        isSuggestion: !prepared.text && !prepared.category && !prepared.areaName,
      };
    } catch {
      const demoMeals = searchDemo(prepared);
      if (demoMeals) {
        return {
          meals: demoMeals,
          offline: true,
          isSuggestion: !prepared.text && !prepared.category && !prepared.areaName,
        };
      }
      return rejectWithValue('Не вдалося завантажити дані. Перевірте інтернет і спробуйте ще раз.');
    }
  }
);

export const fetchMealById = createAsyncThunk(
  'meals/fetchMealById',
  async (id, { rejectWithValue }) => {
    if (String(id).startsWith('d')) {
      return DEMO.find((m) => m.idMeal === id) || DEMO[0];
    }
    try {
      const data = await api(`lookup.php?i=${encodeURIComponent(id)}`);
      const meal = data.meals && data.meals[0];
      if (!meal) throw new Error('Рецепт не знайдено');
      return meal;
    } catch {
      return DEMO.find((m) => m.idMeal === id) || rejectWithValue('Не вдалося завантажити рецепт.');
    }
  }
);

export const fetchRandomMeal = createAsyncThunk(
  'meals/fetchRandomMeal',
  async (_, { rejectWithValue }) => {
    try {
      const data = await api('random.php');
      const meal = data.meals && data.meals[0];
      if (!meal) throw new Error('Порожня відповідь');
      return meal;
    } catch {
      return DEMO[Math.floor(Math.random() * DEMO.length)];
    }
  }
);

const mealsSlice = createSlice({
  name: 'meals',
  initialState: {
    items: [],
    selectedMeal: null,
    status: 'idle',
    modalStatus: 'idle',
    error: null,
    offline: false,
    isSuggestion: true,
    filters: {
      text: '',
      mode: 'name',
      category: '',
      areaName: '',
    },
  },
  reducers: {
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearSelectedMeal(state) {
      state.selectedMeal = null;
      state.modalStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMeals.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchMeals.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.meals;
        state.offline = action.payload.offline;
        state.isSuggestion = action.payload.isSuggestion;
      })
      .addCase(fetchMeals.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Помилка завантаження рецептів';
      })
      .addCase(fetchMealById.pending, (state) => {
        state.modalStatus = 'loading';
      })
      .addCase(fetchMealById.fulfilled, (state, action) => {
        state.modalStatus = 'succeeded';
        state.selectedMeal = action.payload;
      })
      .addCase(fetchMealById.rejected, (state, action) => {
        state.modalStatus = 'failed';
        state.error = action.payload || 'Не вдалося відкрити рецепт';
      })
      .addCase(fetchRandomMeal.pending, (state) => {
        state.modalStatus = 'loading';
      })
      .addCase(fetchRandomMeal.fulfilled, (state, action) => {
        state.modalStatus = 'succeeded';
        state.selectedMeal = action.payload;
      })
      .addCase(fetchRandomMeal.rejected, (state, action) => {
        state.modalStatus = 'failed';
        state.error = action.payload || 'Не вдалося отримати випадковий рецепт';
      });
  },
});

export const { setFilters, clearSelectedMeal } = mealsSlice.actions;
export default mealsSlice.reducer;