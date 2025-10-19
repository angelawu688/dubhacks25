import Image from "next/image";

export default function Header() {
  return (
    <div className="w-full h-12 bg-white flex items-center justify-center fixed top-[44px] left-0 right-0 z-40">
      <div className="w-full max-w-md mx-auto flex items-center justify-center px-5">
        <div className="w-36 h-9 relative">
          {/* Replace with your actual logo */}
          <Image
            src="/logo.svg"
            alt="Logo"
            fill
            className="object-contain"
          />
        </div>
      </div>
    </div>
  );
}
