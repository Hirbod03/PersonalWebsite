import { useEffect } from 'react';
import Navbar from '../../sections/navBar/navBar.jsx';
import PostCard from '../../blog/PostCard.jsx';
import styles from '../../blog/Blog.module.css';
import { posts } from '../../blog/posts.js';
import '../../App.css';

// /blog: every published post, newest first
function BlogIndex() {
  useEffect(() => {
    document.title = 'Blog | Hirbod Hosseini';
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Navbar />
      <main className={styles.pageMain} aria-label="Blog">
        <div className="page">
          <div className="sectionHead">
            <span className="sectionIndex">blog</span>
            <h1 className="sectionTitle">All posts</h1>
            <span className="sectionRule" aria-hidden="true" />
          </div>

          {posts.length === 0 ? (
            <p className={styles.empty}>No posts yet. Check back soon.</p>
          ) : (
            <div className={styles.list}>
              {posts.map(post => <PostCard key={post.slug} post={post} />)}
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default BlogIndex;
