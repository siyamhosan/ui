import { Button } from "@/registry/bases/radix/ui/button";
import { Spinner } from "@/registry/bases/radix/ui/spinner";

export default function SpinnerDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-4">
        <Spinner />
        <Spinner className="size-6" />
        <Spinner className="size-8 text-primary" />
      </div>
      <Button disabled>
        <Spinner />
        Publishing
      </Button>
    </div>
  );
}
