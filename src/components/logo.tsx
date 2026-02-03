import { BookMarked } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <BookMarked className="h-7 w-7 text-primary" />
      <span className="text-2xl font-bold font-headline text-primary">
        꿈툴
      </span>
    </div>
  );
}
