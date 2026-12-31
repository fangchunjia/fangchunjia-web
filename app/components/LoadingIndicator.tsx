import { useEffect, useState } from "react";
import { useFetchers, useNavigation } from "react-router";

// "loading..." in the bottom-right corner while a navigation or fetcher is in
// flight. Shown only after `delay` ms so fast transitions don't flash it.
export default function LoadingIndicator({ delay = 300 }: { delay?: number }) {
  const navigation = useNavigation();
  const fetchers = useFetchers();
  const isLoading =
    navigation.state !== "idle" || fetchers.some((f) => f.state !== "idle");

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setVisible(false);
      return;
    }
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [isLoading, delay]);

  if (!visible) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[calc(var(--spacing-safe-bottom)+0.75rem)] right-gutter z-chrome text-xs pointer-events-none"
    >
      loading...
    </div>
  );
}
