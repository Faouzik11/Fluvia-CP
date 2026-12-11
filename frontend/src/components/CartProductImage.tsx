import Image from "next/image";
import type { CartItem } from "../lib/cart";

export default function CartProductImage({ item, className }: { item: CartItem; className: string }) {
  const image = item.gambar;

  return (
    <div className={`relative shrink-0 overflow-hidden rounded-xl bg-[#dcebe4] ${className}`}>
      {image && <Image src={image} alt="" fill sizes="96px" className="object-cover" unoptimized={image.startsWith("data:")} />}
    </div>
  );
}
