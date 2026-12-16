import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMeals } from './features/meals/mealsSlice';
import SearchPanel from './components/SearchPanel';
import MealList from './components/MealList';
import MealModal from './components/MealModal';

export default function App() {
  const dispatch = useDispatch();
  const filters = useSelector((state) => state.meals.filters);

  useEffect(() => {
    dispatch(fetchMeals(filters));
  }, [dispatch]);

  return (
    <>
      <header>
        <div className="wrap">
          <h1>Пошук кулінарних рецептів</h1>
          <p>Знайдіть страву за назвою чи інгредієнтом (дані з TheMealDB)</p>
        </div>
      </header>
      <main className="wrap">
        <SearchPanel />
        <MealList />
      </main>
      <MealModal />
    </>
  );
}