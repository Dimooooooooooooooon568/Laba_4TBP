import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMeals, fetchRandomMeal, setFilters } from '../features/meals/mealsSlice';

const CATEGORIES = [
  ['Beef', 'Яловичина'], ['Breakfast', 'Сніданок'], ['Chicken', 'Курка'], ['Dessert', 'Десерт'],
  ['Goat', 'Козине м’ясо'], ['Lamb', 'Баранина'], ['Miscellaneous', 'Різне'], ['Pasta', 'Паста'],
  ['Pork', 'Свинина'], ['Seafood', 'Морепродукти'], ['Side', 'Гарнір'], ['Starter', 'Закуска'],
  ['Vegan', 'Веганське'], ['Vegetarian', 'Вегетаріанське'],
];

const AREAS = [
  ['American', 'Американська кухня'], ['British', 'Британська кухня'], ['Canadian', 'Канадська кухня'],
  ['Chinese', 'Китайська кухня'], ['French', 'Французька кухня'], ['Greek', 'Грецька кухня'],
  ['Indian', 'Індійська кухня'], ['Irish', 'Ірландська кухня'], ['Italian', 'Італійська кухня'],
  ['Japanese', 'Японська кухня'], ['Mexican', 'Мексиканська кухня'], ['Polish', 'Польська кухня'],
  ['Spanish', 'Іспанська кухня'], ['Thai', 'Тайська кухня'], ['Turkish', 'Турецька кухня'],
  ['Ukrainian', 'Українська кухня'], ['Vietnamese', 'В’єтнамська кухня'],
];

export default function SearchPanel() {
  const dispatch = useDispatch();
  const filters = useSelector((state) => state.meals.filters);

  const updateAndFetch = (patch) => {
    const nextFilters = { ...filters, ...patch };
    dispatch(setFilters(patch));
    dispatch(fetchMeals(nextFilters));
  };

  return (
    <section className="panel" aria-label="Пошук і фільтри">
      <div>
        <label htmlFor="q">Пошуковий запит</label>
        <input
          id="q"
          type="search"
          value={filters.text}
          placeholder="Наприклад: курка, борщ, лосось"
          autoComplete="off"
          onChange={(e) => updateAndFetch({ text: e.target.value })}
        />
      </div>

      <div>
        <label htmlFor="cat">Категорія</label>
        <select
          id="cat"
          value={filters.category}
          onChange={(e) => updateAndFetch({ category: e.target.value })}
        >
          <option value="">Усі</option>
          {CATEGORIES.map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="area">Кухня світу</label>
        <select
          id="area"
          value={filters.areaName}
          onChange={(e) => updateAndFetch({ areaName: e.target.value })}
        >
          <option value="">Усі</option>
          {AREAS.map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </div>

      <div className="modes">
        <label>
          <input
            type="radio"
            name="mode"
            value="name"
            checked={filters.mode === 'name'}
            onChange={() => updateAndFetch({ mode: 'name' })}
          />
          За назвою
        </label>
        <label>
          <input
            type="radio"
            name="mode"
            value="ingredient"
            checked={filters.mode === 'ingredient'}
            onChange={() => updateAndFetch({ mode: 'ingredient' })}
          />
          За інгредієнтом
        </label>
        <button
          id="find"
          className="btn"
          type="button"
          onClick={() => dispatch(fetchMeals(filters))}
        >
          Знайти рецепт
        </button>
        <button
          id="random"
          className="btn"
          type="button"
          onClick={() => dispatch(fetchRandomMeal())}
        >
          Порадуй мене
        </button>
      </div>
    </section>
  );
}