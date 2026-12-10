import { useEffect } from 'react';

export default function useDocumentTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = title
      ? `${title} | AuthorPosition`
      : 'AuthorPosition — Author Position Booking for Research Publications';
    return () => {
      document.title = previous;
    };
  }, [title]);
}
