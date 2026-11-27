import VaultDockFull from "@/public/icons/vaultdock-full.svg";

export default function VaultDockLogo({ height }: { height: number }) {
  return (
    <span className="flex items-center">
      <VaultDockFull height={height} className={`fill-foreground`} />
    </span>
  );
}
