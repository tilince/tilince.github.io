import React from 'react';
import styles from './ArticlesAndTutorials.module.css';
import { Article } from './index';

interface ArticleCardProps {
  article: Article;
}

const ArticleCard: React.FC<ArticleCardProps> = ({ article }) => {
  const handleReadMore = () => {
    if (article.url) {
      // 预留跳转逻辑
      console.log('Navigate to:', article.url);
    } else {
      console.log('Navigate to article:', article.id);
    }
  };

  return (
    <article className={styles.articleCard}>
      <div className={styles.cardContent}>
        <h3 className={styles.articleTitle}>{article.title}</h3>
        <p className={styles.articleDescription}>{article.description}</p>
      </div>
      <div className={styles.cardFooter}>
        <button 
          className={styles.readMoreButton}
          onClick={handleReadMore}
          aria-label={`Read more about ${article.title}`}
        >
          Read More
        </button>
      </div>
    </article>
  );
};

export default ArticleCard;
