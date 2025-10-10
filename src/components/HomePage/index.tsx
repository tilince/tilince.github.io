import React from "react";
import ArticlesAndTutorials from "../ArticlesAndTutorials";
import BrowseByCategory from "../BrowseByCategory";
import PopularContent from "../PopularContent";
import styles from "./HomePage.module.css";

// 示例数据
const sampleArticles = [
  {
    id: "1",
    title: "Getting Started with React Hooks",
    description:
      "Learn the fundamentals of React Hooks and how to use them effectively in your applications.",
    url: "/blog/react-hooks-guide",
  },
  {
    id: "2",
    title: "Building Responsive Layouts with CSS Grid",
    description:
      "Master CSS Grid to create flexible and responsive web layouts that work on all devices.",
    url: "/blog/css-grid-layouts",
  },
  {
    id: "3",
    title: "TypeScript Best Practices for React",
    description:
      "Discover essential TypeScript patterns and practices for building robust React applications.",
    url: "/blog/typescript-react-best-practices",
  },
  {
    id: "4",
    title: "Modern JavaScript ES2023 Features",
    description:
      "Explore the latest JavaScript features and how they can improve your development workflow.",
    url: "/blog/javascript-es2023-features",
  },
  {
    id: "5",
    title: "Performance Optimization in React",
    description:
      "Learn techniques to optimize your React applications for better performance and user experience.",
    url: "/blog/react-performance-optimization",
  },
  {
    id: "6",
    title: "Introduction to Node.js and Express",
    description:
      "Build your first backend API using Node.js and Express framework with this comprehensive guide.",
    url: "/blog/nodejs-express-intro",
  },
];

const sampleCategories = [
  {
    id: "frontend",
    name: "Frontend Development",
    icon: "🎨",
    count: 15,
    url: "/category/frontend",
  },
  {
    id: "backend",
    name: "Backend Development",
    icon: "⚙️",
    count: 8,
    url: "/category/backend",
  },
  {
    id: "javascript",
    name: "JavaScript",
    icon: "📜",
    count: 12,
    url: "/category/javascript",
  },
  {
    id: "react",
    name: "React",
    icon: "⚛️",
    count: 10,
    url: "/category/react",
  },
  {
    id: "css",
    name: "CSS & Styling",
    icon: "🎭",
    count: 6,
    url: "/category/css",
  },
  {
    id: "tools",
    name: "Development Tools",
    icon: "🔧",
    count: 4,
    url: "/category/tools",
  },
];

const samplePopularArticles = [
  {
    id: "1",
    title: "Complete Guide to React Hooks",
    views: 15420,
    publishDate: "2024-01-15",
    url: "/blog/react-hooks-complete-guide",
  },
  {
    id: "2",
    title: "CSS Grid vs Flexbox: When to Use Which",
    views: 12350,
    publishDate: "2024-01-10",
    url: "/blog/css-grid-vs-flexbox",
  },
  {
    id: "3",
    title: "JavaScript Async/Await Best Practices",
    views: 9870,
    publishDate: "2024-01-08",
    url: "/blog/async-await-best-practices",
  },
  {
    id: "4",
    title: "Building a REST API with Node.js",
    views: 8650,
    publishDate: "2024-01-05",
    url: "/blog/nodejs-rest-api",
  },
  {
    id: "5",
    title: "TypeScript for Beginners",
    views: 7890,
    publishDate: "2024-01-03",
    url: "/blog/typescript-beginners",
  },
  {
    id: "6",
    title: "Modern CSS Techniques",
    views: 6540,
    publishDate: "2024-01-01",
    url: "/blog/modern-css-techniques",
  },
  {
    id: "7",
    title: "React Performance Tips",
    views: 5430,
    publishDate: "2023-12-28",
    url: "/blog/react-performance-tips",
  },
  {
    id: "8",
    title: "Git Workflow Best Practices",
    views: 4320,
    publishDate: "2023-12-25",
    url: "/blog/git-workflow-best-practices",
  },
];

const HomePage: React.FC = () => {
  return (
    <div className={styles.homePage}>
      <div className={styles.mainContent}>
        <ArticlesAndTutorials articles={sampleArticles} maxItems={6} />

        <BrowseByCategory categories={sampleCategories} layout="grid" />
      </div>

      <div className={styles.sidebar}>
        <PopularContent
          articles={samplePopularArticles}
          maxItems={8}
          showViews={true}
          showDate={true}
        />
      </div>
    </div>
  );
};

export default HomePage;
