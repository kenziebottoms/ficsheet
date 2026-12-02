import { type PropsWithChildren } from 'react'
import type { SvgIconComponent } from '@mui/icons-material';

import {
  ElementStyleTextClassNames,
  ElementStyleBackgroundClassNames,
  IconColors
} from './constants';
import type { ElementStyle } from './types'

type Props = PropsWithChildren & {
  type?: "submit" | "reset" | "button";
  style?: ElementStyle;
  small?: boolean;
  circular?: boolean;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  icon?: SvgIconComponent;
  iconFirst?: boolean;
  disabled?: boolean;
  label?: string;
}

const Button = ({
  type = "button",
  onClick = () => { },
  style = 'subtle',
  small = false,
  circular = false,
  className = '',
  icon: Icon,
  iconFirst = false,
  disabled,
  children,
  label,
}: Props) => {
  return <button
    type={type}
    onClick={onClick}
    aria-label={label}
    className={[
      circular ? 'rounded-full p-2' : (small ? 'rounded-md py-[0.2rem] px-2' : 'rounded-lg py-1 px-6'),
      small ? 'text-md gap-2' : 'text-xl gap-3',
      'flex flex-row items-center justify-center font-medium cursor-pointer transition duration-150 ease-in-out hover:brightness-125 hover:saturate-75 outline-primary-highlight focus-within:outline-primary-highlight',
      className,
      `${ElementStyleBackgroundClassNames[style]}`,
      ElementStyleTextClassNames[style],
    ].join(" ")}
    disabled={disabled}
  >
    {Icon && iconFirst && <Icon color={IconColors[style]} />}
    {children}
    {Icon && !iconFirst && <Icon color={IconColors[style]} />}
  </button>
}

export default Button