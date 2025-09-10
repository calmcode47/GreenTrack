const Navbar = () => {
  return (
    <nav className="bg-green-600 p-4 text-white">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">GreenTrack</h1>
        <ul className="flex space-x-4">
          <li><a href="/" className="hover:underline">Home</a></li>
          <li><a href="/dashboard" className="hover:underline">Dashboard</a></li>
          <li><a href="/data-input" className="hover:underline">Data Input</a></li>
          <li><a href="/gamification" className="hover:underline">Gamification</a></li>
          <li><a href="/community-impact" className="hover:underline">Community Impact</a></li>
          <li><a href="/login" className="hover:underline">Login</a></li>
          <li><a href="/register" className="hover:underline">Register</a></li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
