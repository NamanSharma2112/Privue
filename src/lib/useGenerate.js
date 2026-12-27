import { useCallback, useEffect, useRef } from 'react';
import { generate } from './transitions/ui-generation.js';

/* Plays the transitions.dev "agent is generating this" drawing on an element.
   `hold` keeps the element hidden until its run starts, so it never flashes first. */
export function useGenerate() {
  const ref = useRef(null), run = useRef(null);
  const hold = useCallback(() => { if (ref.current) ref.current.dataset.wait = ''; }, []);
  const play = useCallback(async options => {
    await document.fonts.ready;
    if (!ref.current) return;
    run.current?.cancel();
    delete ref.current.dataset.wait;
    run.current = generate(ref.current, options);
    await run.current.finished;
  }, []);
  useEffect(() => () => run.current?.cancel(), []);
  return { ref, hold, play };
}
