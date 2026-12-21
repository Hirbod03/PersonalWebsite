import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../../sections/navBar/navBar.jsx';
import styles from '../../blog/Blog.module.css';
import { formatDate, getPost, renderPost } from '../../blog/posts.js';
import '../../App.css';

const BackIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </svg>
);

// /blog/:slug: one post
function BlogPost() {
  const { slug } = useParams();
  const post = getPost(slug);
  // Post bodies come only from Markdown files committed to this repo by the site owner
  const html = useMemo(() => (post ? renderPost(post) : ''), [post]);

  useEffect(() => {
    document.title = post ? `${post.title} | Hirbod Hosseini` : 'Post not found | Hirbod Hosseini';
    window.scrollTo(0, 0);
  }, [post]);

  return (
    <>
      <Navbar />
      <main className={styles.pageMain} aria-label={post ? post.title : 'Post not found'}>
        <div className={`page ${styles.postPage}`}>
          <Link to="/blog" className={styles.back}><BackIcon /> All posts</Link>

          {post ? (
            <article className={styles.post}>
              <header className={styles.postHeader}>
                <div className={styles.cardTop}>
                  <time className={styles.meta} dateTime={post.date}>{formatDate(post.date)}</time>
                  <span className={styles.meta} aria-hidden="true">·</span>
                  <span className={styles.meta}>{post.readingMinutes} min read</span>
                  {post.draft && <span className={styles.draft}>Draft</span>}
                </div>
                <h1 className={styles.postTitle}>{post.title}</h1>
                {post.summary && <p className={styles.postSummary}>{post.summary}</p>}
                {post.tags.length > 0 && (
                  <ul className={styles.tags} aria-label="Tags">
                    {post.tags.map(tag => <li key={tag}>{tag}</li>)}
                  </ul>
                )}
              </header>
              <div className={styles.prose} dangerouslySetInnerHTML={{ __html: html }} />
            </article>
          ) : (
            <div className={styles.notFound}>
              <h1 className={styles.postTitle}>Post not found</h1>
              <p className={styles.empty}>That post doesn&apos;t exist, or it was moved.</p>
              <Link className="btn btnPrimary" to="/blog">See all posts</Link>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default BlogPost;
