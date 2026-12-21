import { useContext } from 'react';
import { AppContext } from '@/context/AppContext';

export default function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('Компонент должен находиться внутри AppContext.');
  return value;
}
