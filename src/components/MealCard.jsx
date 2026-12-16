import React, { useEffect, useState } from 'react';
import { translateText } from '../features/meals/mealsSlice';

export default function MealCard({ meal, onSelect }) {
  const [title, setTitle] = useState(meal.strMeal);

  useEffect(() => {
    let active = true;
    setTitle(meal.strMeal);
    translateText(meal.strMeal, 'en', 'uk')
      .then((ua) => active && ua && setTitle(ua))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [meal.idMeal, meal.strMeal]);

  const thumb = meal.strMealThumb
    ? meal.strMealThumb.startsWith('data:')
      ? meal.strMealThumb
      : `${meal.strMealThumb}/preview`
    : null;

  return (
    <button className="card" data-id={meal.idMeal} type="button" onClick={() => onSelect(meal.idMeal)}>
      {thumb ? (
        <img src={thumb} alt={title} loading="lazy" />
      ) : (
        <div className="ph">{meal.emoji || '🍽️'}</div>
      )}
      <h3>{title}</h3>
      <small>
        {meal.strCategory
          ? `${meal.strCategory} · ${meal.strArea || ''}`
          : 'Натисніть, щоб відкрити'}
      </small>
    </button>
  );
}