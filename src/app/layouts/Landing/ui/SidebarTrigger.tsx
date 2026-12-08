"use client";

import { useUserStore } from "@entities/user";
import { SidebarTrigger as BaseSidebarTrigger } from "@shared/ui/sidebar";
import React from "react";

export const SidebarTrigger = (
  props: React.ComponentProps<typeof BaseSidebarTrigger>,
) => {
  const isAdmin = useUserStore(s => s.user?.isAdmin === true);
  if (!isAdmin) return null;
  return <BaseSidebarTrigger {...props} />;
};
