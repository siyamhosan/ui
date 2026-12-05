import { RouteError } from "@/registry/bases/radix/components/route-error";

const error = Object.assign(new Error("The schedule could not be loaded."), {
  digest: "3f9a1c07",
});

export default function RouteErrorDemo() {
  return <RouteError error={error} reset={() => {}} />;
}
