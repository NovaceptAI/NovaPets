import { useEffect, useState } from 'react';
import { isKitchenOpen } from '../data/delivery';

/** Whether we're taking orders right now. Updates if we open or close while the page is up. */
export const useKitchenOpen = () => {
  const [isOpen, setIsOpen] = useState(isKitchenOpen);

  useEffect(() => {
    const timer = setInterval(() => setIsOpen(isKitchenOpen()), 30000);
    return () => clearInterval(timer);
  }, []);

  return isOpen;
};
