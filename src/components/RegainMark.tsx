interface RegainMarkProps {
  size?: number;
  color?: string;
}

export function RegainMark({ size = 24, color = '#7ED957' }: RegainMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5.5 5.5C5.5 4.4 6.4 3.5 7.5 3.5H20.5C21.6 3.5 22.5 4.4 22.5 5.5V7.2C22.5 8.8 21.6 10.3 20.2 11.1L16.8 13.1C16.2 13.5 16.2 14.5 16.8 14.9L20.2 16.9C21.6 17.7 22.5 19.2 22.5 20.8V22.5C22.5 23.6 21.6 24.5 20.5 24.5H7.5C6.4 24.5 5.5 23.6 5.5 22.5V20.8C5.5 19.2 6.4 17.7 7.8 16.9L11.2 14.9C11.8 14.5 11.8 13.5 11.2 13.1L7.8 11.1C6.4 10.3 5.5 8.8 5.5 7.2V5.5Z"
        fill={color}
      />
    </svg>
  );
}
