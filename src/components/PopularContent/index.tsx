import React from 'react';
import styles from './PopularContent.module.css';
import PopularList from './PopularList';

export interface PopularArticle {
  id: string;
  title: string;
  url?: string;
  views?: number;
  publishDate?: string;
}

interface PopularContentProps {
  title?: string;
  articles: PopularArticle[];
  maxItems?: number;
  showViews?: boolean;
  showDate?: boolean;
}

const PopularContent: React.FC<PopularContentProps> = ({
  title = "Popular Content",
  articles,
  maxItems = 10,
  showViews = false,
  showDate = false
}) => {
  const displayArticles = articles.slice(0, maxItems);

  return (
    <aside className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
      </div>
      <PopularList 
        articles={displayArticles} 
        showViews={showViews}
        showDate={showDate}
      />
    </aside>
  );
};

export default PopularContent;
