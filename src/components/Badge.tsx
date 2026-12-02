import type { PropsWithChildren, ReactNode } from "react";

import { ElementStyleTextClassNames, ElementStyleBackgroundClassNames, } from "./constants";
import type { ElementStyle } from "./types";

const BadgeContainerClassNames: Record<ElementStyle, string> = {
  primary: "border-indigo-500",
  secondary: "border-pink-500",
  subtle: "border-zinc-500",
  transparent: "",
  cautionary: "",
  active_transparent: "",
};
const BadgeBodyClassNames: Record<ElementStyle, string> = {
  primary: "text-purple-300 text-shadow-lg/50 text-shadow-violet-800 bg-linear-45/shorter from-indigo-800/50 via-orange-600/50 to-indigo-800/50 from-15% via-75% to-90%",
  secondary: "text-pink-300 text-shadow-lg/50 text-shadow-pink-950 bg-linear-45/oklab from-pink-900/50 via-pink-600/50 to-pink-900/50 from-30% via-80% to-90%",
  subtle: "text-zinc-400 text-shadow-lg/30 bg-linear-45/shorter from-zinc-800/50 via-zinc-600/50 to-zinc-800/50 from-20% via-80% to-90%",
  transparent: "",
  cautionary: "",
  active_transparent: "",
};

type Props = PropsWithChildren & {
  title?: string | ReactNode;
  style?: ElementStyle;
  className?: string;
}
const Badge = ({
  title,
  style = "primary",
  className,
  children,
}: Props) => {
  return <div className={[
    className,
    BadgeContainerClassNames[style],
    'flex flex-col rounded-lg border-2 bg-background text-center',
  ].join(" ")}>
    {title && <h4 className={[
      ElementStyleTextClassNames[style],
      ElementStyleBackgroundClassNames[style],
      'py-2 px-3 rounded-t-md leading-6 shadow-md/50'
    ].join(" ")}>
      {title}
    </h4>}
    <div className={[
      "py-2 px-3 text-center rounded-b-lg text-2xl grow flex flex-col items-center justify-center",
      BadgeBodyClassNames[style]
    ].join(" ")}>
      {children}
    </div>
  </div>
}

export default Badge