import { Link } from 'react-router-dom';
import PostCard from '../../blog/PostCard.jsx';
import styles from '../../blog/Blog.module.css';
import { posts } from '../../blog/posts.js';

const LATEST_COUNT = 3;

// Home page section: the newest posts, with a link to the full list.
// Renders nothing until there is at least one published post.
function Blog() {
  if (posts.length === 0) return null;

  const latest = posts.slice(0, LATEST_COUNT);

  return (
    <section id="blog" className="section" aria-label="Blog section">
      <div className="page">
        <div className="sectionHead">
          <span className="sectionIndex">04</span>
          <h1 className="sectionTitle">Blog</h1>
          <span className="sectionRule" aria-hidden="true" />
        </div>

        <div className={styles.grid}>
          {latest.map(post => <PostCard key={post.slug} post={post} />)}
        </div>

        <div className={styles.allPosts}>
          <Link className="btn btnGhost" to="/blog">
            All posts ({posts.length})
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Blog;
