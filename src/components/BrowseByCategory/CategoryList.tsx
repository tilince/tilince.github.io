import React from 'react';
import styles from './BrowseByCategory.module.css';
import CategoryItem from './CategoryItem';
import { Category } from './index';

interface CategoryListProps {
  categories: Category[];
  layout: 'grid' | 'list';
}

const CategoryList: React.FC<CategoryListProps> = ({ categories, layout }) => {
  const listClassName = layout === 'grid' 
    ? styles.categoryGrid 
    : styles.categoryList;

  return (
    <div className={listClassName}>
      {categories.map((category) => (
        <CategoryItem 
          key={category.id} 
          category={category} 
          layout={layout}
        />
      ))}
    </div>
  );
};

export default CategoryList;
