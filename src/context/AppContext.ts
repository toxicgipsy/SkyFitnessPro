import { createContext } from 'react';
import type useApplication from '@/hooks/useApplication';

export const AppContext = createContext<ReturnType<
  typeof useApplication
> | null>(null);
