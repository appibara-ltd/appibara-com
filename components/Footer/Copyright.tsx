"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function Copyright() {
  const year = useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => null,
  );

  return (
    <div className="font-nunito">
      © 2025{year && year > 2025 ? ` - ${year}` : ""} Appibara LTD. All rights
      reserved.
    </div>
  );
}
