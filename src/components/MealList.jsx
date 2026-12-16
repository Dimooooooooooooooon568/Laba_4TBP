import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMealById } from '../features/meals/mealsSlice';
import MealCard from './MealCard';

export default function MealList() {
  const dispatch = useDispatch();
  const { items, status, error, offline, isSuggestion } = useSelector((state) => state.meals);

  let statusText = '';
  let isError = false;

  if (status === 'loading') {
    statusText = 'Завантажуємо рецепти…';
  } else if (status === 'failed') {
    statusText = error || 'Помилка завантаження.';
    isError = true;
  } else if (items.length === 0) {
    statusText = 'Нічого не знайдено. Спробуйте інший запит.';
  } else if (isSuggestion) {
    statusText = offline
      ? 'Немає зв’язку з TheMealDB — показано приклади рецептів.'
      : 'Пропозиції для вас. Або введіть свій запит.';
  } else {
    statusText = `Знайдено рецептів: ${items.length}${offline ? ' (запасні дані)' : ''}`;
  }

  return (
    <>
      <p id="status" role="status" aria-live="polite" className={isError ? 'error' : ''}>
        {statusText}
      </p>
      <section id="results" className="grid">
        {items.map((meal) => (
          <MealCard
            key={meal.idMeal}
            meal={meal}
            onSelect={(id) => dispatch(fetchMealById(id))}
          />
        ))}
      </section>
    </>
  );
}