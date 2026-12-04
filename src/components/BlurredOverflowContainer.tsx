import { type PropsWithChildren } from 'react'

const BlurredOverflowContainer = ({
  x = false,
  className = '',
  children,
}: PropsWithChildren & {
  x?: boolean;
  className?: string;
}) => {
  return <div className={`${x ? 'overflow-x-auto mask-scroll-x -mx-1 px-2' : ''} ${className}`}>
    {children}
  </div>
}

export default BlurredOverflowContainer