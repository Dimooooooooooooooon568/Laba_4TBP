import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearSelectedMeal, translateText } from '../features/meals/mealsSlice';

export default function MealModal() {
  const dispatch = useDispatch();
  const meal = useSelector((state) => state.meals.selectedMeal);

  const [title, setTitle] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [instructions, setInstructions] = useState('');
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    if (!meal) return;
    const rawIngs = [];
    for (let i = 1; i <= 20; i++) {
      const name = meal[`strIngredient${i}`];
      if (name && name.trim()) {
        rawIngs.push(`${name} — ${(meal[`strMeasure${i}`] || '').trim()}`);
      }
    }
    setTitle(meal.strMeal);
    setIngredients(rawIngs);
    setInstructions(meal.strInstructions || '');
    setTranslating(true);

    let active = true;
    Promise.all([
      translateText(meal.strMeal, 'en', 'uk'),
      translateText(rawIngs.join('\n'), 'en', 'uk'),
      translateText(meal.strInstructions || '', 'en', 'uk'),
    ])
      .then(([uaTitle, uaIngs, uaSteps]) => {
        if (!active) return;
        setTitle(uaTitle);
        const splitIngs = uaIngs.split('\n');
        if (splitIngs.length === rawIngs.length) setIngredients(splitIngs);
        setInstructions(uaSteps);
      })
      .catch(() => {})
      .finally(() => active && setTranslating(false));

    return () => {
      active = false;
    };
  }, [meal]);

  if (!meal) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) dispatch(clearSelectedMeal());
      }}
    >
      <div className="modal">
        <button className="close" type="button" onClick={() => dispatch(clearSelectedMeal())}>
          Закрити
        </button>
        {translating && <span className="tr-badge">Перекладаємо…</span>}
        <h2>{title}</h2>
        <div className="tags">
          {meal.strCategory && <span>{meal.strCategory}</span>}
          {meal.strArea && <span>{meal.strArea}</span>}
        </div>
        {meal.strMealThumb && <img src={meal.strMealThumb} alt={title} />}
        <h3>Інгредієнти</h3>
        <ul className="ing">
          {ingredients.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
        <h3>Приготування</h3>
        <p className="steps">{instructions}</p>
        {meal.strYoutube && (
          <p>
            <a href={meal.strYoutube} target="_blank" rel="noopener noreferrer">
              Відео-рецепт на YouTube
            </a>
          </p>
        )}
      </div>
    </div>
  );
}