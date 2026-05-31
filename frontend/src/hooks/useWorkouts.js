import { useLocalStorage } from './useStorage';
import { todayKey } from '../utils/calculations';

export function useWorkouts() {
  const [workouts, setWorkouts] = useLocalStorage('nf-workouts', []);

  const todayWorkouts = workouts.filter(w => w.date === todayKey());

  const todayCaloriesBurned = todayWorkouts.reduce((acc, w) => acc + (w.calories_burned || 0), 0);

  function addWorkout(workout) {
    const entry = {
      id: Date.now().toString(),
      date: todayKey(),
      time: new Date().toLocaleTimeString('fr-CH', { hour: '2-digit', minute: '2-digit' }),
      ...workout,
    };
    setWorkouts(prev => [...prev, entry]);
    return entry;
  }

  function removeWorkout(id) {
    setWorkouts(prev => prev.filter(w => w.id !== id));
  }

  return { workouts, todayWorkouts, todayCaloriesBurned, addWorkout, removeWorkout };
}
