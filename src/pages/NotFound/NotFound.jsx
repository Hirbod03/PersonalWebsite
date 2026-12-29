import { Link, useLocation } from 'react-router-dom'
import '../../App.css'
import useTitle from '../../common/useTitle.js'
import styles from './NotFound.module.css'

// Written like a failed run of the hero's test suite
function NotFound() {
  const { pathname } = useLocation()
  useTitle('Page not found | Hirbod')

  return (
    <main className={`page ${styles.page}`}>
      <h1 className={styles.title}>Page not found</h1>
      <p className={styles.lede}>There is nothing at this address. I ran it twice, so it isn&apos;t flaky.</p>

      <div className={styles.log}>
        <p><span className={styles.fail} aria-hidden="true">✗</span> testPageExists()</p>
        <p className={styles.detail}>XCTAssertTrue failed: no page at <b>{pathname}</b></p>
        <p className={styles.fail}>** TEST FAILED **</p>
      </div>

      <div className={styles.actions}>
        <Link to="/" className="btn btnPrimary">Go to the home page</Link>
        <Link to="/pitchviz" className="btn btnGhost">Compare football pitches</Link>
      </div>
    </main>
  )
}

export default NotFound
