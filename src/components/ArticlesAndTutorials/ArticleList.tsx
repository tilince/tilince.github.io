import React from 'react';
import styles from './ArticlesAndTutorials.module.css';
import ArticleCard from './ArticleCard';
import { Article } from './index';

interface ArticleListProps {
  articles: Article[];
}

const ArticleList: React.FC<ArticleListProps> = ({ articles }) => {
  return (
    <div className={styles.articleList}>
      {articles.map((article) => (
        <ArticleCard key={article.id} article={article} />
      ))}
    </div>
  );
};

export default ArticleList;
