import { Role } from '@/types';
import { Badge } from '@/components/ui/badge';

interface RoleBadgeProps {
  role: Role;
}

export const RoleBadge = ({ role }: RoleBadgeProps) => {
  const variants = {
    LAWYER: 'default',
    ADMIN: 'destructive',
    VIEWER: 'secondary',
  } as const;

  return (
    <Badge variant={variants[role]} className="font-medium">
      {role}
    </Badge>
  );
};
