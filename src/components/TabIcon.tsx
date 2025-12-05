 import React from 'react';
import Svg, { Path } from 'react-native-svg';

export type IconName = 'Home' | 'Gauge' | 'PencilLine' | 'CalendarFold' | 'Calendar' | 'Library' | 'User';

interface TabIconProps {
  name: IconName;
  color: string;
  size?: number;
}

export const TabIcon: React.FC<TabIconProps> = ({ name, color, size = 24 }) => {
  const renderIcon = () => {
    switch (name) {
      case 'Home':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M9 22V12H15V22M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z"
              stroke={color}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        );
      case 'Gauge':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M12 14L16 10M3.34 19C2.46222 17.4798 2.00007 15.7553 2 13.9999C1.99993 12.2445 2.46195 10.52 3.33962 8.99973C4.21729 7.47948 5.47967 6.21705 6.99989 5.33932C8.52011 4.4616 10.2446 3.99951 12 3.99951C13.7554 3.99951 15.4799 4.4616 17.0001 5.33932C18.5203 6.21705 19.7827 7.47948 20.6604 8.99973C21.538 10.52 22.0001 12.2445 22 13.9999C21.9999 15.7553 21.5378 17.4798 20.66 19"
              stroke={color}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        );
      case 'PencilLine':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M12 19.9998H21M15 4.99976L18 7.99976M16.376 3.62173C16.7741 3.22364 17.314 3 17.877 3C18.44 3 18.9799 3.22364 19.378 3.62173C19.7761 4.01982 19.9997 4.55975 19.9997 5.12273C19.9997 5.68572 19.7761 6.22564 19.378 6.62373L7.36798 18.6347C7.13007 18.8726 6.836 19.0467 6.51298 19.1407L3.64098 19.9787C3.55493 20.0038 3.46372 20.0053 3.37689 19.9831C3.29006 19.9608 3.2108 19.9157 3.14742 19.8523C3.08404 19.7889 3.03887 19.7097 3.01662 19.6228C2.99437 19.536 2.99588 19.4448 3.02098 19.3587L3.85898 16.4867C3.9532 16.1641 4.12722 15.8704 4.36498 15.6327L16.376 3.62173Z"
              stroke={color}
              strokeWidth="1.33"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        );
      case 'Calendar':
      case 'CalendarFold':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M8 2V6M16 2V6M3 10H21M15 22V18C15 17.4696 15.2107 16.9609 15.5858 16.5858C15.9609 16.2107 16.4696 16 17 16H21M21 17V6C21 5.46957 20.7893 4.96086 20.4142 4.58579C20.0391 4.21071 19.5304 4 19 4H5C4.46957 4 3.96086 4.21071 3.58579 4.58579C3.21071 4.96086 3 5.46957 3 6V20C3 20.5304 3.21071 21.0391 3.58579 21.4142C3.96086 21.7893 4.46957 22 5 22H16L21 17Z"
              stroke={color}
              strokeWidth="1.33"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        );
      case 'Library':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M4 19.5V4.5C4 4.10218 4.15804 3.72064 4.43934 3.43934C4.72064 3.15804 5.10218 3 5.5 3H9.5C9.89782 3 10.2794 3.15804 10.5607 3.43934C10.842 3.72064 11 4.10218 11 4.5V19.5M4 19.5C4 19.8978 4.15804 20.2794 4.43934 20.5607C4.72064 20.842 5.10218 21 5.5 21H18.5C18.8978 21 19.2794 20.842 19.5607 20.5607C19.842 20.2794 20 19.8978 20 19.5V9.5C20 9.10218 19.842 8.72064 19.5607 8.43934C19.2794 8.15804 18.8978 8 18.5 8H11M4 19.5C4 19.1022 4.15804 18.7206 4.43934 18.4393C4.72064 18.158 5.10218 18 5.5 18H11"
              stroke={color}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        );
      case 'User':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z"
              stroke={color}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        );
      default:
        return null;
    }
  };

  return renderIcon();
};
