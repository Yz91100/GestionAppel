

function Header() {
  return (
    <div
      style={{
        backgroundColor: "white",
        borderBottom: "1px solid #ddd"
      }}
    >
      {/* conteneur centré */}
      <div style={{
        maxWidth: "900px",
        margin: "0 auto",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 20px"
      }}>
        {/* Logo */}
        <img
          src="/logo.png"
          alt="Logo Telecom"
          style={{ height: "60px" }}
        />

        {/* Bouton menu */}
        <button
          style={{
            padding: "8px 15px",
            border: "1px solid black",
            backgroundColor: "white",
            borderRadius: "5px",
            cursor: "pointer"
          }}
        >
          Menu
        </button>
      </div>
    </div>
  );
}

export default Header;