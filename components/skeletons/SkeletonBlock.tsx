type SkeletonBlockProps = {
  width?: string;
  height?: string;
  className?: string;
};

export function SkeletonBlock({
  width,
  height,
  className = "",
}: SkeletonBlockProps) {
  return (
    <div
      aria-hidden="true"
      style={
        width || height
          ? {
              ...(width ? { width } : {}),
              ...(height ? { height } : {}),
            }
          : undefined
      }
      className={`animate-pulse rounded bg-neutral-200 motion-reduce:animate-none ${className}`.trim()}
    />
  );
}
