import { useLocalStorage } from './useStorage';

export function useProfile() {
  const [profile, setProfile] = useLocalStorage('nf-profile', null);
  return { profile, setProfile };
}
