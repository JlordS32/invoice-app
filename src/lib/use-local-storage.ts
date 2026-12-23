import { useCallback, useEffect, useState } from "react";

type Updater<T> = T | ((prev: T) => T);
type SetValue<T> = (value: Updater<T>) => void;

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T): [T, SetValue<T>] {
  const [fallback] = useState(initialValue);
  const [value, setValue] = useState<T>(() => readStorage(key, initialValue));

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) setValue(readStorage(key, fallback));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key, fallback]);

  const update = useCallback<SetValue<T>>(
    (next) => {
      const resolved = typeof next === "function" ? (next as (p: T) => T)(value) : next;
      writeStorage(key, resolved);
      setValue(resolved);
    },
    [key, value],
  );

  return [value, update];
}
