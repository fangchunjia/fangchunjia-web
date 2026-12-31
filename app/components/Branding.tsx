import FangchunjiaGraphic from "~/assets/graphics/fangchunjia.svg?react";

export default function Branding() {
  return (
    <div
      className="w-brand pl-4 pt-1 pb-1 *:fill-accent h-fit"
      aria-hidden="true"
    >
      <FangchunjiaGraphic />
    </div>
  );
}
