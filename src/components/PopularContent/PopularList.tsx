import React from 'react';
import styles from './PopularContent.module.css';
import PopularItem from './PopularItem';
import { PopularArticle } from './index';

interface PopularListProps {
  articles: PopularArticle[];
  showViews?: boolean;
  showDate?: boolean;
}

const PopularList: React.FC<PopularListProps> = ({ 
  articles, 
  showViews = false,
  showDate = false 
}) => {
  return (
    <div className={styles.popularList}>
      {articles.map((article, index) => (
        <PopularItem 
          key={article.id} 
          article={article} 
          rank={index + 1}
          showViews={showViews}
          showDate={showDate}
        />
      ))}
    </div>
  );
};

export default PopularList;
