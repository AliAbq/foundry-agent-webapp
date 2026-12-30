
import React, { useState, useMemo } from 'react';
import {
  Button,
  Spinner,
  Text,
  Input,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import {
  Dismiss24Regular,
  ChatAdd24Regular,
  Delete24Regular,
  Search24Regular,
  DismissCircle24Regular,
} from '@fluentui/react-icons';
import type { ConversationSummary } from '../types/appState';
import pdcLogo from './core/PDC_Entra_Logo.png';

interface ConversationSidebarProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  conversations: ConversationSummary[];
  isLoading: boolean;
  hasMore: boolean;
  currentConversationId: string | null;
  onSelectConversation: (conversationId: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (conversationId: string) => void;
  onLoadMore: () => void;
}

const useStyles = makeStyles({
  sidebar: {
    width: '290px',
    flexShrink: 0,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    backgroundColor: tokens.colorNeutralBackground2,
    borderRight: `1px solid ${tokens.colorNeutralStroke1}`,
    padding: '16px',
    overflow: 'hidden',
    position: 'relative',
    zIndex: 10,

    '@media (max-width: 768px)': {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      width: 'min(290px, 90vw)',
      boxShadow: tokens.shadow16,
    },
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
  },

  logo: {
    width: '110px',
    height: '48px',
    objectFit: 'contain',
  },

  subtitle: {
    fontSize: '11px',
    color: tokens.colorNeutralForeground3,
    lineHeight: '1.5',
    marginBottom: '18px',
  },

  newChatButton: {
    width: '100%',
    minHeight: '42px',
    marginBottom: '12px',
    borderRadius: '8px',
  },

  searchBox: {
    width: '100%',
    marginBottom: '16px',
  },

  history: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    overflowX: 'hidden',
  },

  groupTitle: {
    display: 'block',
    fontSize: '11px',
    fontWeight: 600,
    color: tokens.colorNeutralForeground3,
    marginTop: '16px',
    marginBottom: '8px',
    paddingLeft: '8px',
  },

  conversationItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    marginBottom: '4px',
    borderRadius: '8px',
    backgroundColor: 'transparent',

    '&:hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },

  conversationItemActive: {
    backgroundColor: tokens.colorNeutralBackground1Selected,
  },

  conversationButton: {
    flex: 1,
    minWidth: 0,
    border: 'none',
    backgroundColor: 'transparent',
    color: tokens.colorNeutralForeground1,
    padding: '10px 8px',
    cursor: 'pointer',
    textAlign: 'left',
    fontFamily: 'inherit',
    borderRadius: '8px',

    '&:focus-visible': {
      outline: `2px solid ${tokens.colorBrandStroke1}`,
    },
  },

  conversationTitle: {
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: '13px',
  },

  conversationDate: {
    display: 'block',
    fontSize: '10px',
    color: tokens.colorNeutralForeground3,
    marginTop: '4px',
  },

  deleteButton: {
    flexShrink: 0,
  },

  emptyState: {
    textAlign: 'center',
    padding: '24px 8px',
    color: tokens.colorNeutralForeground3,
  },

  loadMoreButton: {
    width: '100%',
    marginTop: '12px',
  },

  footer: {
    borderTop: `1px solid ${tokens.colorNeutralStroke1}`,
    paddingTop: '14px',
    marginTop: '12px',
    textAlign: 'center',
  },

  footerTitle: {
    display: 'block',
    fontSize: '12px',
    fontWeight: 600,
    color: tokens.colorBrandForeground1,
  },

  developer: {
    display: 'block',
    fontSize: '10px',
    marginTop: '4px',
    color: tokens.colorNeutralForeground3,
  },
});

function getDateGroup(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  const today = new Date();

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return 'Today';
  }

  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }

  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setHours(0, 0, 0, 0);
  sevenDaysAgo.setDate(today.getDate() - 6);

  if (date >= sevenDaysAgo) {
    return 'Previous 7 Days';
  }

  return 'Older Conversations';
}

export const ConversationSidebar: React.FC<
  ConversationSidebarProps
> = ({
  isOpen,
  onOpenChange,
  conversations,
  isLoading,
  hasMore,
  currentConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onLoadMore,
}) => {
  const styles = useStyles();
  const [searchQuery, setSearchQuery] = useState('');

  const groupedConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = conversations
      .filter(conversation =>
        !query ||
        (conversation.title || 'Untitled')
          .toLowerCase()
          .includes(query)
      )
      .sort((a, b) => b.createdAt - a.createdAt);

    const groups: Record<string, ConversationSummary[]> = {
      'Today': [],
      'Yesterday': [],
      'Previous 7 Days': [],
      'Older Conversations': [],
    };

    filtered.forEach(conversation => {
      const group = getDateGroup(conversation.createdAt);
      groups[group].push(conversation);
    });

    return groups;
  }, [conversations, searchQuery]);

  const hasResults = Object.values(groupedConversations)
    .some(group => group.length > 0);

  if (!isOpen) return null;

  return (
    <aside
      className={styles.sidebar}
      aria-label="Conversation history"
    >
      <div className={styles.header}>
        <img
          src={pdcLogo}
          alt="PDC"
          className={styles.logo}
        />

        <Button
          appearance="subtle"
          icon={<Dismiss24Regular />}
          aria-label="Close sidebar"
          onClick={() => onOpenChange(false)}
        />
      </div>

      <Text className={styles.subtitle}>
        Southern Region Project Management
      </Text>

      <Button
        appearance="primary"
        icon={<ChatAdd24Regular />}
        className={styles.newChatButton}
        onClick={() => {
          setSearchQuery('');
          onNewChat();

          if (window.innerWidth <= 768) {
            onOpenChange(false);
          }
        }}
      >
        New Chat | محادثة جديدة
      </Button>

      <Input
        className={styles.searchBox}
        placeholder="Search conversations..."
        aria-label="Search conversations"
        value={searchQuery}
        onChange={(_, data) => setSearchQuery(data.value)}
        contentBefore={<Search24Regular />}
        contentAfter={
          searchQuery ? (
            <Button
              appearance="transparent"
              size="small"
              icon={<DismissCircle24Regular />}
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
            />
          ) : undefined
        }
      />

      <div className={styles.history}>
        {isLoading && conversations.length === 0 ? (
          <Spinner
            size="small"
            label="Loading conversations..."
          />
        ) : !hasResults ? (
          <div className={styles.emptyState}>
            <Text>
              {searchQuery
                ? 'No matching conversations'
                : 'No conversations yet'}
            </Text>
          </div>
        ) : (
          Object.entries(groupedConversations).map(
            ([groupName, items]) =>
              items.length > 0 && (
                <section key={groupName}>
                  <Text className={styles.groupTitle}>
                    {groupName.toUpperCase()}
                  </Text>

                  {items.map(conversation => (
                    <div
                      key={conversation.id}
                      className={`${styles.conversationItem} ${
                        conversation.id === currentConversationId
                          ? styles.conversationItemActive
                          : ''
                      }`}
                    >
                      <button
                        type="button"
                        className={styles.conversationButton}
                        title={conversation.title || 'Untitled'}
                        aria-current={
                          conversation.id === currentConversationId
                            ? 'true'
                            : undefined
                        }
                        onClick={() => {
                          onSelectConversation(conversation.id);

                          if (window.innerWidth <= 768) {
                            onOpenChange(false);
                          }
                        }}
                      >
                        <span className={styles.conversationTitle}>
                          {conversation.title || 'Untitled'}
                        </span>

                        <span className={styles.conversationDate}>
                          {new Date(
                            conversation.createdAt * 1000
                          ).toLocaleDateString()}
                        </span>
                      </button>

                      <Button
                        appearance="subtle"
                        size="small"
                        icon={<Delete24Regular />}
                        className={styles.deleteButton}
                        aria-label={`Delete ${conversation.title || 'conversation'}`}
                        onClick={() => {
                          const confirmed = window.confirm(
                            'Delete this conversation?\nهل تريد حذف هذه المحادثة؟'
                          );

                          if (confirmed) {
                            onDeleteConversation(conversation.id);
                          }
                        }}
                      />
                    </div>
                  ))}
                </section>
              )
          )
        )}

        {hasMore && (
          <Button
            appearance="subtle"
            className={styles.loadMoreButton}
            disabled={isLoading}
            onClick={onLoadMore}
          >
            {isLoading ? 'Loading...' : 'Load more conversations'}
          </Button>
        )}
      </div>

      <div className={styles.footer}>
        <Text className={styles.footerTitle}>
          PDC-AI
        </Text>

        <Text className={styles.developer}>
          Developed by Ali Abdulkhaliq
        </Text>
      </div>
    </aside>
  );
};
