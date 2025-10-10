import React from 'react';
import styles from './BrowseByCategory.module.css';
import { Category } from './index';

interface CategoryItemProps {
  category: Category;
  layout: 'grid' | 'list';
}

const CategoryItem: React.FC<CategoryItemProps> = ({ category, layout }) => {
  const handleCategoryClick = () => {
    if (category.url) {
      // 预留跳转逻辑
      console.log('Navigate to category:', category.url);
    } else {
      console.log('Navigate to category:', category.id);
    }
  };

  const itemClassName = layout === 'grid' 
    ? styles.categoryItemGrid 
    : styles.categoryItemList;

  return (
    <div 
      className={itemClassName}
      onClick={handleCategoryClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleCategoryClick();
        }
      }}
      aria-label={`Browse ${category.name} category`}
    >
      {category.icon && (
        <div className={styles.categoryIcon}>
          {/* 这里可以是图标组件或emoji */}
          <span>{category.icon}</span>
        </div>
      )}
      <div className={styles.categoryContent}>
        <h3 className={styles.categoryName}>{category.name}</h3>
        {category.count !== undefined && (
          <span className={styles.categoryCount}>
            {category.count} {category.count === 1 ? 'article' : 'articles'}
          </span>
        )}
      </div>
    </div>
  );
};

export default CategoryItem;
