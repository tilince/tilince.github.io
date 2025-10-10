import React from 'react';
import styles from './ArticlesAndTutorials.module.css';
import ArticleList from './ArticleList';

export interface Article {
  id: string;
  title: string;
  description: string;
  url?: string;
}

interface ArticlesAndTutorialsProps {
  title?: string;
  articles: Article[];
  maxItems?: number;
}

const ArticlesAndTutorials: React.FC<ArticlesAndTutorialsProps> = ({
  title = "Articles and Tutorials",
  articles,
  maxItems = 6
}) => {
  const displayArticles = articles.slice(0, maxItems);

  return (
    <section className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.subtitle}>
          Explore our latest articles and in-depth tutorials
        </p>
      </div>
      <ArticleList articles={displayArticles} />
    </section>
  );
};

export default ArticlesAndTutorials;
