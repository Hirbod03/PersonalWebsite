import { Component, Suspense } from 'react'

// Wraps a part of the site that comes in its own file. If that file never arrives, for example because
// the connection dropped, only this part shows an error. Without it, React blanks the whole page.
class LoadBoundary extends Component {
  state = { hasFailed: false }

  static getDerivedStateFromError() {
    return { hasFailed: true }
  }

  render() {
    const { loading = null, failed = null, children } = this.props
    if (this.state.hasFailed) return failed
    return <Suspense fallback={loading}>{children}</Suspense>
  }
}

export default LoadBoundary
