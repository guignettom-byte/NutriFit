import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useProfile } from './hooks/useProfile';
import { useMeals } from './hooks/useMeals';
import { useWorkouts } from './hooks/useWorkouts';
import Onboarding from './screens/Onboarding';
import Welcome from './screens/Welcome';
import Home from './screens/Home';
import Journal from './screens/Journal';
import Recettes from './screens/Recettes';
import Training from './screens/Training';
import Profil from './screens/Profil';
import BottomNav from './components/BottomNav';

export default function App() {
  const { profile, setProfile } = useProfile();
  const { meals, todayMeals, todayTotals, addMeal, removeMeal, getMealsByDate, calcStreak } = useMeals();
  const { workouts, todayWorkouts, todayCaloriesBurned, addWorkout, removeWorkout } = useWorkouts();
  const [showWelcome, setShowWelcome] = React.useState(() => !localStorage.getItem('nf-profile'));
  const [showOnboarding, setShowOnboarding] = React.useState(false);

  function handleOnboardingComplete(data) {
    setProfile(data);
    setShowOnboarding(false);
    setShowWelcome(false);
  }

  function handleReset() {
    localStorage.removeItem('nf-profile');
    localStorage.removeItem('nf-meals');
    localStorage.removeItem('nf-workouts');
    window.location.reload();
  }

  function handleRestartOnboarding() {
    setProfile(null);
    setShowOnboarding(true);
    setShowWelcome(false);
  }

  if (showWelcome && !profile) {
    return (
      <div className="app-shell">
        <Welcome onStart={() => { setShowWelcome(false); setShowOnboarding(true); }} />
      </div>
    );
  }

  if (showOnboarding || !profile) {
    return (
      <div className="app-shell">
        <Onboarding onComplete={handleOnboardingComplete} />
      </div>
    );
  }

  const sharedProps = { profile, meals, workouts, todayMeals, todayTotals, todayCaloriesBurned, addMeal, removeMeal, getMealsByDate, calcStreak, addWorkout, removeWorkout, todayWorkouts };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Routes>
          <Route path="/" element={<Home {...sharedProps} />} />
          <Route path="/journal" element={<Journal {...sharedProps} />} />
          <Route path="/recettes" element={<Recettes {...sharedProps} />} />
          <Route path="/training" element={<Training {...sharedProps} />} />
          <Route path="/profil" element={<Profil {...sharedProps} onReset={handleReset} onRestartOnboarding={handleRestartOnboarding} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}
