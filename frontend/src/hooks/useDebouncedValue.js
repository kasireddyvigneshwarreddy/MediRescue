import { useEffect, useState } from 'react';

export default function useDebouncedValue(value, delay = 250) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedValue(value), Math.max(0, delay));
    return () => clearTimeout(timeoutId);
  }, [value, delay]);

  return debouncedValue;
}
