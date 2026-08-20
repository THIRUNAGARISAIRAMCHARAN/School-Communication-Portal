import { useState, useRef, useCallback } from 'react';

export function useAvatar() {
  const [expression, setExpression] = useState('neutral');
  const avatarRef = useRef(null);

  const speak = useCallback((text) => {
    setExpression('talking');
    setTimeout(() => setExpression('neutral'), (text || '').length * 100);
  }, []);

  return { avatarRef, expression, setExpression, speak };
}
