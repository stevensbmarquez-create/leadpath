import { useEffect, useState } from 'react';
import { aiStatus, type AiStatus } from '../ai/client';

export function useAiStatus(): AiStatus | undefined {
  const [s, setS] = useState<AiStatus>();
  useEffect(() => { aiStatus().then(setS); }, []);
  return s;
}
