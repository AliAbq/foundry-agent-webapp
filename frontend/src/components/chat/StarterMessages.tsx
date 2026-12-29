
import type { ReactNode } from 'react';
import { AgentIcon } from '../core/AgentIcon';
import styles from './StarterMessages.module.css';

interface IStarterMessageProps {
  agentName?: string;
  agentDescription?: string;
  agentLogo?: string;
  starterPrompts?: string[];
  onPromptClick?: (prompt: string) => void;
}

type IconType = 'status' | 'reports' | 'schedule' | 'risk';

interface ProjectPrompt {
  title: string;
  arabic: string;
  icon: IconType;
  prompt: string;
}

// PDC Southern Region project management shortcuts

const projectPrompts: ProjectPrompt[] = [
  {
    title: 'Project Status',
    arabic: 'حالة المشاريع',
    icon: 'status',
    prompt:
      'Provide an overview of Southern Region project status using available project data, including progress, milestones, and delayed activities.',
  },
  {
    title: 'Project Reports',
    arabic: 'تقارير المشاريع',
    icon: 'reports',
    prompt:
      'Prepare a Southern Region project management summary report using available data, including achievements, progress, issues, and recommended actions.',
  },
  {
    title: 'Project Schedule',
    arabic: 'الجداول الزمنية',
    icon: 'schedule',
    prompt:
      'Review available Southern Region project schedules, upcoming milestones, delayed activities, and potential schedule impacts.',
  },
  {
    title: 'Risk Analysis',
    arabic: 'تحليل المخاطر',
    icon: 'risk',
    prompt:
      'Analyze Southern Region project risks using available information, including risk priority, potential impact, and recommended mitigation actions.',
  },
];

// Project management SVG icons

const ProjectIcon = ({ type }: { type: IconType }) => {
  const paths: Record<IconType, ReactNode> = {
    status: (
      <>
        <path d="M3 3v18h18" />
        <path d="M7 14l4-4 4 4 6-7" />
      </>
    ),
    reports: (
      <>
        <path d="M6 3h8l4 4v14H6z" />
        <path d="M14 3v5h4" />
        <path d="M9 17v-3M12 17v-6M15 17v-4" />
      </>
    ),
    schedule: (
      <>
        <rect
          x="3"
          y="5"
          width="18"
          height="16"
          rx="2"
        />
        <path d="M16 3v4M8 3v4M3 10h18" />
        <path d="M8 15h2M14 15h2M8 18h2" />
      </>
    ),
    risk: (
      <>
        <path d="M12 3l9 4v5c0 5-9 9-9 9s-9-4-9-9V7z" />
        <path d="M12 8v5" />
        <path d="M12 16h.01" />
      </>
    ),
  };

  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[type]}
    </svg>
  );
};

// PDC-AI Southern Region welcome screen

export const StarterMessages = ({
  agentName,
  agentLogo,
  onPromptClick,
}: IStarterMessageProps): ReactNode => {
  return (
    <div className={styles.zeroprompt}>
      <div className={styles.content}>

        {/* PDC corporate logo */}

        <div className={styles.logoWrapper}>
          <AgentIcon
            alt={agentName ?? 'PDC-AI'}
            size="large"
            logoUrl={agentLogo}
          />
        </div>

        {/* Welcome title */}

        <h1 className={styles.welcome}>
          Welcome to PDC-AI
        </h1>

        {/* English welcome message */}

        <div className={styles.caption} lang="en">
          Your Intelligent Assistant for Southern Region Project Management
        </div>

        {/* Arabic welcome message */}

        <div
          className={styles.arabicCaption}
          lang="ar"
          dir="rtl"
        >
          مرحباً بك في مساعدك الذكي لإدارة المشاريع الجنوبية
        </div>

      </div>

      {/* Southern Region project management shortcuts */}

      {onPromptClick && (
        <ul className={styles.promptList}>
          {projectPrompts.map((item) => (
            <li key={item.icon}>
              <button
                className={styles.promptCard}
                onClick={() => onPromptClick(item.prompt)}
                type="button"
                title={item.prompt}
                aria-label={`${item.title} - ${item.arabic}`}
              >
                <span className={styles.promptIcon}>
                  <ProjectIcon type={item.icon} />
                </span>

                <span className={styles.promptText}>
                  {item.title}
                </span>

                <span
                  className={styles.promptArabic}
                  lang="ar"
                  dir="rtl"
                >
                  {item.arabic}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
