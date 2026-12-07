import { ExternalImageThumb } from "@/registry/bases/radix/components/external-image-thumb";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="100%" height="100%" fill="hsl(210 50% 40%)"/><circle cx="100" cy="100" r="56" fill="hsl(210 60% 70%)"/></svg>`;
const IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

export default function ExternalImageThumbDemo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-4">
      <ExternalImageThumb src={IMAGE} alt="Logo small" size="sm" />
      <ExternalImageThumb src={IMAGE} alt="Logo medium" size="md" />
      <ExternalImageThumb src={IMAGE} alt="Logo large" size="lg" />
      <ExternalImageThumb src={IMAGE} alt="Avatar" shape="circle" />
      <ExternalImageThumb src={IMAGE} alt="Screenshot" aspect="video" />
      <ExternalImageThumb src={IMAGE} alt="Open logo" onClick={() => {}} />
      <ExternalImageThumb alt="No image" src={null} />
      <ExternalImageThumb
        alt="Blocked image"
        src={IMAGE}
        error="Blocked by host"
      />
    </div>
  );
}
