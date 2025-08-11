import Image from "next/image";

type AvatarProps = {
  name: string;
  src?: string;
  size?: number;
  className?: string;
  emojiFallback?: string;
};

export default function Avatar({ name, src, size = 36, className = "", emojiFallback }: AvatarProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      className={`relative rounded-full overflow-hidden bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 grid place-items-center select-none ${className}`}
      style={{ width: size, height: size }}
      aria-label={`${name} avatar`}
      title={name}
    >
      {src ? (
        <Image src={src} alt={name} fill sizes={`${size}px`} className="object-cover" />
      ) : emojiFallback ? (
        <span className="text-lg leading-none">{emojiFallback}</span>
      ) : (
        <span className="text-xs font-medium">{initials}</span>
      )}
    </div>
  );
}


