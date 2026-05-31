import { useLocalStorage } from './useStorage';
import { todayKey } from '../utils/calculations';

export function useMeals() {
  const [meals, setMeals] = useLocalStorage('nf-meals', []);

  const todayMeals = meals.filter(m => m.date === todayKey());

  function addMeal(meal) {
    const entry = {
      id: Date.now().toString(),
      date: todayKey(),
      time: new Date().toLocaleTimeString('fr-CH', { hour: '2-digit', minute: '2-digit' }),
      ...meal,
    };
    setMeals(prev => [...prev, entry]);
    return entry;
  }

  function removeMeal(id) {
    setMeals(prev => prev.filter(m => m.id !== id));
  }

  function getMealsByDate(date) {
    return meals.filter(m => m.date === date);
  }

  function calcStreak() {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      if (meals.some(m => m.date === key)) streak++;
      else break;
    }
    return streak;
  }

  const todayTotals = todayMeals.reduce(
    (acc, m) => ({
      calories: acc.calories + (m.calories || 0),
      proteines: acc.proteines + (m.proteines || 0),
      glucides: acc.glucides + (m.glucides || 0),
      lipides: acc.lipides + (m.lipides || 0),
    }),
    { calories: 0, proteines: 0, glucides: 0, lipides: 0 }
  );

  return { meals, todayMeals, todayTotals, addMeal, removeMeal, getMealsByDate, calcStreak };
}
