function Header() {
  return (
    <header className="bg-white border-b border-gray-300">
      <div className="max-w-4xl mx-auto flex items-center justify-between px-6 py-3">
        
        {/* Logo */}
        <img 
          src="/logo.png" 
          alt="Logo Telecom"
          className="h-14"
        />

        {/* Bouton Menu */}
        <button
          className="px-4 py-2 bg-white border border-black rounded-md 
                     hover:bg-gray-100 transition font-medium"
        >
          Menu
        </button>

      </div>
    </header>
  );
}

export default Header;
