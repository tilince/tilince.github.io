import React from 'react';
import styles from './PopularContent.module.css';
import { PopularArticle } from './index';

interface PopularItemProps {
  article: PopularArticle;
  rank: number;
  showViews?: boolean;
  showDate?: boolean;
}

const PopularItem: React.FC<PopularItemProps> = ({ 
  article, 
  rank, 
  showViews = false,
  showDate = false 
}) => {
  const handleArticleClick = () => {
    if (article.url) {
      // 预留跳转逻辑
      console.log('Navigate to:', article.url);
    } else {
      console.log('Navigate to article:', article.id);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    } catch {
      return dateString;
    }
  };

  const formatViews = (views: number) => {
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}k`;
    }
    return views.toString();
  };

  return (
    <article className={styles.popularItem}>
      <div className={styles.rankNumber}>{rank}</div>
      <div className={styles.itemContent}>
        <h4 
          className={styles.itemTitle}
          onClick={handleArticleClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              handleArticleClick();
            }
          }}
          aria-label={`Read article: ${article.title}`}
        >
          {article.title}
        </h4>
        {(showViews || showDate) && (
          <div className={styles.itemMeta}>
            {showViews && article.views && (
              <span className={styles.views}>
                {formatViews(article.views)} views
              </span>
            )}
            {showDate && article.publishDate && (
              <span className={styles.date}>
                {formatDate(article.publishDate)}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export default PopularItem;
