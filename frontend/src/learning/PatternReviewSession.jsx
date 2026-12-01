import { useState } from 'react';
import { emptyPatternReview, PatternReviewContext } from './patternReviewSession';

// Bounded practice drafts survive related-concept navigation, not a page reload.
// Keep this provider outside the pathname-keyed route error boundary.
export default function PatternReviewSession({ children }) {
  const session = useState(emptyPatternReview);
  return <PatternReviewContext.Provider value={session}>{children}</PatternReviewContext.Provider>;
}
