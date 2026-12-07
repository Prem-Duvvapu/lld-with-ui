import { useState } from 'react';
import { emptyUmlReview, UmlReviewContext } from './session';

export default function UmlReviewSession({ children }) {
  const session = useState(emptyUmlReview);
  return <UmlReviewContext.Provider value={session}>{children}</UmlReviewContext.Provider>;
}
