/**
 * Offline fixture seed: a small set of real, well-known movies so the app is
 * fully playable/testable without a TMDb key. Overlapping directors and actors
 * make the clue colors meaningful. Run: npm run seed:fixtures
 *
 * For a real, broad pool use `npm run seed` (requires TMDB_API_KEY).
 */
import "dotenv/config";
import { prisma } from "../lib/prisma";

type Fixture = {
  id: number;
  title: string;
  year: number;
  revenue: number;
  country: string;
  director: { id: number; name: string };
  cast: { id: number; name: string }[];
  genres: { id: number; name: string }[];
};

const G = {
  action: { id: 28, name: "Action" },
  adventure: { id: 12, name: "Adventure" },
  comedy: { id: 35, name: "Comedy" },
  crime: { id: 80, name: "Crime" },
  drama: { id: 18, name: "Drama" },
  romance: { id: 10749, name: "Romance" },
  scifi: { id: 878, name: "Science Fiction" },
  thriller: { id: 53, name: "Thriller" },
};

const NOLAN = { id: 525, name: "Christopher Nolan" };
const CAINE = { id: 3895, name: "Michael Caine" };
const DICAPRIO = { id: 6193, name: "Leonardo DiCaprio" };
const MCCONAUGHEY = { id: 10297, name: "Matthew McConaughey" };

const FIXTURES: Fixture[] = [
  {
    id: 27205,
    title: "Inception",
    year: 2010,
    revenue: 836836967,
    country: "US",
    director: NOLAN,
    cast: [
      DICAPRIO,
      { id: 24045, name: "Joseph Gordon-Levitt" },
      { id: 2524, name: "Tom Hardy" },
      { id: 27578, name: "Elliot Page" },
    ],
    genres: [G.action, G.scifi, G.adventure],
  },
  {
    id: 155,
    title: "The Dark Knight",
    year: 2008,
    revenue: 1004558444,
    country: "US",
    director: NOLAN,
    cast: [
      { id: 3894, name: "Christian Bale" },
      { id: 1810, name: "Heath Ledger" },
      { id: 7036, name: "Aaron Eckhart" },
      CAINE,
    ],
    genres: [G.drama, G.action, G.crime],
  },
  {
    id: 157336,
    title: "Interstellar",
    year: 2014,
    revenue: 701729206,
    country: "US",
    director: NOLAN,
    cast: [
      MCCONAUGHEY,
      { id: 1813, name: "Anne Hathaway" },
      { id: 83002, name: "Jessica Chastain" },
      CAINE,
    ],
    genres: [G.adventure, G.drama, G.scifi],
  },
  {
    id: 106646,
    title: "The Wolf of Wall Street",
    year: 2013,
    revenue: 392000000,
    country: "US",
    director: { id: 1032, name: "Martin Scorsese" },
    cast: [
      DICAPRIO,
      { id: 9779, name: "Jonah Hill" },
      { id: 234352, name: "Margot Robbie" },
      MCCONAUGHEY,
    ],
    genres: [G.crime, G.drama, G.comedy],
  },
  {
    id: 278,
    title: "The Shawshank Redemption",
    year: 1994,
    revenue: 28341469,
    country: "US",
    director: { id: 4504, name: "Frank Darabont" },
    cast: [
      { id: 535, name: "Tim Robbins" },
      { id: 192, name: "Morgan Freeman" },
      { id: 4505, name: "Bob Gunton" },
    ],
    genres: [G.drama, G.crime],
  },
  {
    id: 680,
    title: "Pulp Fiction",
    year: 1994,
    revenue: 213928762,
    country: "US",
    director: { id: 138, name: "Quentin Tarantino" },
    cast: [
      { id: 8891, name: "John Travolta" },
      { id: 2231, name: "Samuel L. Jackson" },
      { id: 139, name: "Uma Thurman" },
      { id: 62, name: "Bruce Willis" },
    ],
    genres: [G.thriller, G.crime],
  },
  {
    id: 496243,
    title: "Parasite",
    year: 2019,
    revenue: 258773645,
    country: "KR",
    director: { id: 21684, name: "Bong Joon-ho" },
    cast: [
      { id: 20738, name: "Song Kang-ho" },
      { id: 62782, name: "Lee Sun-kyun" },
      { id: 1310030, name: "Cho Yeo-jeong" },
    ],
    genres: [G.comedy, G.thriller, G.drama],
  },
  {
    id: 13,
    title: "Forrest Gump",
    year: 1994,
    revenue: 677387716,
    country: "US",
    director: { id: 24, name: "Robert Zemeckis" },
    cast: [
      { id: 31, name: "Tom Hanks" },
      { id: 32, name: "Robin Wright" },
      { id: 33, name: "Gary Sinise" },
    ],
    genres: [G.comedy, G.drama, G.romance],
  },
  {
    id: 98,
    title: "Gladiator",
    year: 2000,
    revenue: 460583960,
    country: "US",
    director: { id: 578, name: "Ridley Scott" },
    cast: [
      { id: 934, name: "Russell Crowe" },
      { id: 73421, name: "Joaquin Phoenix" },
      { id: 10220, name: "Connie Nielsen" },
    ],
    genres: [G.action, G.drama, G.adventure],
  },
  {
    id: 603,
    title: "The Matrix",
    year: 1999,
    revenue: 463517383,
    country: "US",
    director: { id: 9339, name: "Lana Wachowski" },
    cast: [
      { id: 6384, name: "Keanu Reeves" },
      { id: 2975, name: "Laurence Fishburne" },
      { id: 530, name: "Carrie-Anne Moss" },
    ],
    genres: [G.action, G.scifi],
  },
];

async function main() {
  await prisma.game.upsert({
    where: { slug: "popular-movies" },
    update: {},
    create: {
      slug: "popular-movies",
      name: "Popular Movies",
      description:
        "Guess today's movie from a pool of acclaimed and popular films. Each guess reveals clues.",
      poolFilter: JSON.stringify({ list: "top_rated" }),
    },
  });

  for (const f of FIXTURES) {
    const data = {
      id: f.id,
      title: f.title,
      releaseDate: `${f.year}-01-01`,
      releaseYear: f.year,
      revenue: f.revenue,
      originCountry: f.country,
      posterPath: null,
      popularity: 100,
      director: JSON.stringify(f.director),
      cast: JSON.stringify(f.cast.map((c, i) => ({ ...c, order: i }))),
      genres: JSON.stringify(f.genres),
      eligibleForDaily: true,
    };
    await prisma.movie.upsert({ where: { id: f.id }, update: data, create: data });
  }

  const count = await prisma.movie.count();
  console.log(`Seeded ${FIXTURES.length} fixtures. DB has ${count} movies.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
