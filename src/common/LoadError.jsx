// What a LoadBoundary shows in place of the part that is missing
const LoadError = ({ name }) => (
  <div className="page loadError" role="alert">
    <p>{name} didn&apos;t load. Check your connection and try again.</p>
    <button type="button" className="btn btnGhost" onClick={() => window.location.reload()}>
      Reload the page
    </button>
  </div>
)

export default LoadError
