// components/layout/Footer.jsx
// A simple shared footer, shown at the bottom of every page.

function Footer() {
  return (
    <footer className="bg-ink text-cream/70 mt-16">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="font-display text-lg text-cream">
            Re<span className="text-clay">Wear</span>
          </p>
          <p className="text-sm text-center">
            🌱 Buy less. Choose well. Make it last. — Circular fashion, one thrifted find at a time.
          </p>
        </div>
        <p className="text-xs text-center sm:text-left mt-4 text-cream/40">
          &copy; {new Date().getFullYear()} ReWear Thrift Store. Built for learning purposes.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
