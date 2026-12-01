/** Shown while the backend makes the proposal. */
export function MakingScreen() {
  return (
    <div className="page">
      <main className="content">
        <section className="card-center" role="status" aria-labelledby="making-heading">
          <span className="spinner" aria-hidden="true" />
          <h1 id="making-heading" className="h1-small">Making the quotation</h1>
          <p className="lead">This takes about a minute. Keep this page open.</p>
        </section>
      </main>
    </div>
  )
}
