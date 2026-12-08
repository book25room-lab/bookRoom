"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOutIcon, UserIcon, User as ProfileIcon, LogIn } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@shared/ui/dropdown-menu";
import { Button } from "@shared/ui/button";
import { useUserStore } from "@entities/user";
import { Spinner } from "@shared/ui/spinner";
import { useSignOut } from "@features/auth";

export function UserDropdownMenu() {
  return (
    <DropdownMenu>
      <Trigger />
      <DropdownMenuContent>
        <AuthMenuItems />
        <GuestItems />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Trigger() {
  const isLoading = useUserStore((s) => s.isLoading);

  return (
    <DropdownMenuTrigger asChild disabled={isLoading}>
      <Button disabled={isLoading} size="icon" variant="outline">
        {isLoading ? <Spinner /> : <ProfileIcon />}
      </Button>
    </DropdownMenuTrigger>
  );
}

function AuthMenuItems() {
  const isLoading = useUserStore((s) => s.isLoading);
  const user = useUserStore((s) => s.user);
  const signOut = useSignOut();

  if (!user) return null;

  return (
    <>
      <DropdownMenuItem asChild>
        <Link href="/profile"><UserIcon /> Мій профіль</Link>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        onClick={signOut}
        disabled={isLoading}
        variant="destructive"
      >
        <LogOutIcon />
        Log out
      </DropdownMenuItem>
    </>
  );
}

function GuestItems() {
  const isLoading = useUserStore((s) => s.isLoading);
  const user = useUserStore((s) => s.user);
  const router = useRouter();

  if (user) return null;

  return (
    <>
      <DropdownMenuItem variant="success" onClick={() => router.push("/auth/login")} disabled={isLoading}>
        <LogIn />
        Log in
      </DropdownMenuItem>
    </>
  );
}
