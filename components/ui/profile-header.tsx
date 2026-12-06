import { cn } from "@/lib/cn";

import { Avatar } from "./avatar";
import type { IconName } from "./icon";
import { SocialIcon } from "./social-icon";

type ProfileSocial = {
  icon: IconName;
  label: string;
  href?: string;
};

type ProfileHeaderProps = {
  name: string;
  bio?: string;
  avatarSize?: "md" | "lg";
  socials?: ProfileSocial[];
  // ชื่อเป็น <h1> ตามต้นแบบ — หน้าที่มี <h1> อื่นแล้วให้เปลี่ยนระดับ (docs/ui.md)
  headingLevel?: "h1" | "h2" | "p";
  className?: string;
};

export function ProfileHeader({
  name,
  bio,
  avatarSize = "lg",
  socials,
  headingLevel: Heading = "h1",
  className,
}: ProfileHeaderProps) {
  return (
    <header className={cn("flex flex-col items-center text-center", className)}>
      <Avatar name={name} size={avatarSize} />
      <Heading className="mt-4 text-heading-md text-ink">{name}</Heading>
      {bio ? <p className="mt-2 max-w-[36ch] text-[15px] leading-[22px] text-ink-muted">{bio}</p> : null}
      {socials && socials.length > 0 ? (
        <div className="mt-2 flex flex-wrap justify-center gap-1">
          {socials.map((social) => (
            <SocialIcon key={social.label} {...social} />
          ))}
        </div>
      ) : null}
    </header>
  );
}
