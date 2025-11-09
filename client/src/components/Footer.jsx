export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-success text-white mt-5">
      <div className="container py-4">
        <div className="row align-items-center">
          <div className="col-md-6">
            <h5 className="fw-bold mb-2">AgriLearn Portal</h5>
            <p className="small mb-0">
              Empowering farmers and trainers through sustainable learning.
            </p>
          </div>

          <div className="col-md-6 text-md-end mt-3 mt-md-0">
            <a
              href="https://krushiprasar.org"
              target="_blank"
              rel="noreferrer"
              className="text-white text-decoration-none me-3"
            >
              Visit KrushiPrasar NGO
            </a>
            <a
              href="mailto:info@agrilearn.org"
              className="text-white text-decoration-none"
            >
              Contact Us
            </a>
          </div>
        </div>

        <hr className="border-light my-3" />

        <div className="text-center small">
          © {year} AgriLearn Portal | Designed for KrushiPrasar NGO
        </div>
      </div>
    </footer>
  )
}
