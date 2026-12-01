import { createContext, useContext, useState } from 'react';

export const PatternReviewContext = createContext(null);
export const emptyPatternReview = () => ({ active: 0, responses: {}, compared: {}, application: '' });

export function usePatternReviewSession() {
  const shared = useContext(PatternReviewContext);
  const local = useState(emptyPatternReview);
  return shared || local;
}
