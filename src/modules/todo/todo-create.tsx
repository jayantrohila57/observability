import { Sheet, SheetPopup, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "../../components/ui/button";

export default function TodoCreate({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Sheet>
      <SheetTrigger render={<Button>Add Todo</Button>}></SheetTrigger>
      <SheetPopup variant="inset">{children}</SheetPopup>
    </Sheet>
  );
}
