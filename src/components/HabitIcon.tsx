import React from 'react';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { HabitIconName } from '../types/trazzo';

interface HabitIconProps {
  name: HabitIconName;
  color: string;
  size?: number;
}

export function HabitIcon({ name, color, size = 20 }: HabitIconProps) {
  const strokeWidth = 1.8;

  switch (name) {
    case 'moon':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'lotus':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 4.5C9.5 8 9.5 12.5 12 16.5C14.5 12.5 14.5 8 12 4.5Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M12 16.5C8 16 5.2 13.2 4.5 9.5C8 9.8 10.6 12.2 12 16.5Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M12 16.5C16 16 18.8 13.2 19.5 9.5C16 9.8 13.4 12.2 12 16.5Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Line
            x1="7"
            y1="19.5"
            x2="17"
            y2="19.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'droplet':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3.5C12 3.5 6 10.2 6 14.5a6 6 0 0 0 12 0C18 10.2 12 3.5 12 3.5Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'globe':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="12"
            cy="12"
            r="8.5"
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Line
            x1="3.8"
            y1="12"
            x2="20.2"
            y2="12"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Path
            d="M12 3.5C14.4 5.9 15.7 8.9 15.7 12C15.7 15.1 14.4 18.1 12 20.5C9.6 18.1 8.3 15.1 8.3 12C8.3 8.9 9.6 5.9 12 3.5Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'book':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 6.2C4 5.1 4.9 4.2 6 4.2H10.5C11.3 4.2 12 4.9 12 5.7V19.5C12 18.8 11.3 18.2 10.5 18.2H5.5C4.7 18.2 4 17.5 4 16.7V6.2Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M20 6.2C20 5.1 19.1 4.2 18 4.2H13.5C12.7 4.2 12 4.9 12 5.7V19.5C12 18.8 12.7 18.2 13.5 18.2H18.5C19.3 18.2 20 17.5 20 16.7V6.2Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'spark':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3.5L14.2 9.8L20.5 12L14.2 14.2L12 20.5L9.8 14.2L3.5 12L9.8 9.8L12 3.5Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
  }
}
