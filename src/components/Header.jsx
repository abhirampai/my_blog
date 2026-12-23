import Image from "next/image";
import { Avatar } from "./ui/avatar";

import Link from "next/link";

const Header = () => {
  return (
    <header className="w-full">
      <div className="flex flex-col items-center gap-3 text-center">
        <Avatar className="h-20 w-20 ring-4 ring-muted">
          <Image
            src="/abhirampai.jpeg"
            alt="@abhirampai"
            width={100}
            height={100}
            className="h-full w-full rounded-full object-cover"
            priority
          />
        </Avatar>
        <p className="text-2xl font-semibold tracking-tight text-foreground">
          Abhiram R Pai
        </p>
        <p className="text-sm leading-6 text-muted-foreground sm:text-base">
          Notes on software engineering, AI, and building systems from scratch.
        </p>
        <p className="text-sm font-medium leading-6 sm:text-base">
          Software AI Engineer @{" "}
          <Link
            className="underline decoration-muted-foreground/50 underline-offset-4 transition-colors hover:text-primary"
            href="https://galent.com/"
            target="_blank"
            rel="no_referrer"
          >
            Galent
          </Link>
        </p>
        <span className="text-xs text-muted-foreground sm:text-sm">
          Get updates via{" "}
          <Link
            href="/feed.xml"
            target="_blank"
            rel="no_referrer"
            className="underline underline-offset-4 transition-colors hover:text-primary"
          >
            RSS
          </Link>{" "}
          feed
        </span>
      </div>
    </header>
  );
};

export default Header;
