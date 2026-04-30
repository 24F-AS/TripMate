const developers = [
  {
    name: 'TripMate Core Team',
    role: 'Product & Platform',
    bio: 'Building a travel matching experience that helps strangers become safe, compatible co-travelers.',
  },
  {
    name: 'Community Design Crew',
    role: 'Experience & Visual Design',
    bio: 'Shaping the look, feel, and warmth of TripMate so every part of the product feels human and adventurous.',
  },
  {
    name: 'Future Contributors',
    role: 'Open Collaboration',
    bio: 'TripMate is designed to keep growing with new ideas like smarter matching, live presence, and safer travel tools.',
  },
];

const DevelopersPage = () => {
  return (
    <section className="developers-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Developers</p>
          <h1>Built for travelers, by builders who love momentum</h1>
        </div>
      </div>

      <div className="developers-grid">
        {developers.map((developer) => (
          <article key={developer.name} className="developer-card">
            <h2>{developer.name}</h2>
            <span>{developer.role}</span>
            <p>{developer.bio}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default DevelopersPage;
