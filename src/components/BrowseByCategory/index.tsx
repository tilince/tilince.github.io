import React from 'react';
import styles from './BrowseByCategory.module.css';
import CategoryList from './CategoryList';

export interface Category {
  id: string;
  name: string;
  icon?: string;
  url?: string;
  count?: number;
}

interface BrowseByCategoryProps {
  title?: string;
  categories: Category[];
  layout?: 'grid' | 'list';
}

const BrowseByCategory: React.FC<BrowseByCategoryProps> = ({
  title = "Browse By Category",
  categories,
  layout = 'grid'
}) => {
  return (
    <section className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.subtitle}>
          Discover content organized by topics and technologies
        </p>
      </div>
      <CategoryList categories={categories} layout={layout} />
    </section>
  );
};

export default BrowseByCategory;
