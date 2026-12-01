import { createContext, useContext, useState } from 'react';

export const UmlReviewContext = createContext(null);
export const emptyUmlReview = () => ({ draft: '', reflection: '', exportText: '' });
export function useUmlReviewSession() {
  const shared = useContext(UmlReviewContext);
  const local = useState(emptyUmlReview);
  return shared || local;
}
