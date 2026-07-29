import { UserButton } from "@clerk/nextjs";

import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth/current-user";
import { ROLE_LABELS } from "@/lib/auth/roles";

export async function UserMenu() {
  const { user } = await getCurrentUser();

  return (
    <div className="flex items-center gap-2.5">
      <Badge variant="outline" className="hidden sm:inline-flex">
        {ROLE_LABELS[user.role]}
      </Badge>
      <UserButton
        appearance={{
          elements: {
            avatarBox: "size-8",
          },
        }}
      />
    </div>
  );
}
