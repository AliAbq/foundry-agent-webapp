
import React from 'react';
import styles from './BuiltWithBadge.module.css';

interface BuiltWithBadgeProps {
  className?: string;
}

export const BuiltWithBadge: React.FC<BuiltWithBadgeProps> = ({
  className
}) => {
  return (
    <div
      className={`${styles.badge} ${className || ''}`}
    >
      <span className={styles.text}>
        PDC-AI | Intelligent Project Management
      </span>

      <span className={styles.developer}>
        Developed by Ali Abdulkhaliq
      </span>
    </div>
  );
};
