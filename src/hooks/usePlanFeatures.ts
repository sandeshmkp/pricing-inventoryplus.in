import { useMemo } from 'react';
import { 
  getDerivedPlans, 
  getDerivedMatrix, 
  getDerivedDetailsFeatures 
} from '../data/featuresData';

/**
 * usePlanFeatures Hook
 * Provides derived feature sets for different parts of the application.
 * All data is derived from the master list in featuresData.ts.
 */
export const usePlanFeatures = () => {
  const plans = useMemo(() => getDerivedPlans(), []);
  const matrixFeatures = useMemo(() => getDerivedMatrix(), []);
  const allFeatures = useMemo(() => getDerivedDetailsFeatures(), []);

  return {
    plans,
    matrixFeatures,
    allFeatures
  };
};
