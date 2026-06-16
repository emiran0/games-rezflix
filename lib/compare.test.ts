import { describe, expect, it } from "vitest";
import { compare } from "./compare";
import type { MovieData } from "./types";

function movie(overrides: Partial<MovieData>): MovieData {
  return {
    id: 1,
    title: "Test",
    releaseDate: "2000-01-01",
    releaseYear: 2000,
    revenue: 100_000_000,
    originCountry: "US",
    posterPath: null,
    popularity: 1,
    director: { id: 10, name: "Dir" },
    cast: [
      { id: 1, name: "A", order: 0 },
      { id: 2, name: "B", order: 1 },
      { id: 3, name: "C", order: 2 },
      { id: 4, name: "D", order: 3 },
    ],
    genres: [
      { id: 28, name: "Action" },
      { id: 18, name: "Drama" },
      { id: 35, name: "Comedy" },
    ],
    ...overrides,
  };
}

const answer = movie({ id: 99 });

describe("release year", () => {
  it("green on exact match", () => {
    expect(compare(movie({ releaseYear: 2000 }), answer).releaseYear).toMatchObject({
      state: "green",
      arrow: null,
    });
  });
  it("yellow within 5 years, no arrow", () => {
    expect(compare(movie({ releaseYear: 2004 }), answer).releaseYear).toMatchObject({
      state: "yellow",
      arrow: null,
    });
  });
  it("red + up arrow when answer is newer", () => {
    expect(compare(movie({ releaseYear: 1980 }), answer).releaseYear).toMatchObject({
      state: "red",
      arrow: "up",
    });
  });
  it("red + down arrow when answer is older", () => {
    expect(compare(movie({ releaseYear: 2020 }), answer).releaseYear).toMatchObject({
      state: "red",
      arrow: "down",
    });
  });
  it("gray when year unknown", () => {
    expect(compare(movie({ releaseYear: null }), answer).releaseYear.state).toBe("gray");
  });
});

describe("director", () => {
  it("green when same id", () => {
    expect(compare(movie({ director: { id: 10, name: "Dir" } }), answer).director.state).toBe("green");
  });
  it("red when different", () => {
    expect(compare(movie({ director: { id: 11, name: "Other" } }), answer).director.state).toBe("red");
  });
});

describe("cast", () => {
  it("shows up to 4 chips, green when present in answer", () => {
    const res = compare(
      movie({
        cast: [
          { id: 1, name: "A", order: 0 },
          { id: 999, name: "Z", order: 1 },
        ],
      }),
      answer
    );
    expect(res.cast).toHaveLength(2);
    expect(res.cast[0]).toMatchObject({ label: "A", state: "green" });
    expect(res.cast[1]).toMatchObject({ label: "Z", state: "red" });
  });
});

describe("genres", () => {
  it("green when shared, red otherwise, max 3", () => {
    const res = compare(
      movie({
        genres: [
          { id: 28, name: "Action" },
          { id: 12, name: "Adventure" },
        ],
      }),
      answer
    );
    expect(res.genres[0]).toMatchObject({ label: "Action", state: "green" });
    expect(res.genres[1]).toMatchObject({ label: "Adventure", state: "red" });
  });
});

describe("revenue", () => {
  it("green within 5%", () => {
    expect(compare(movie({ revenue: 104_000_000 }), answer).revenue.state).toBe("green");
  });
  it("yellow within 15%, no arrow", () => {
    expect(compare(movie({ revenue: 112_000_000 }), answer).revenue).toMatchObject({
      state: "yellow",
      arrow: null,
    });
  });
  it("red + up arrow when answer revenue higher", () => {
    expect(compare(movie({ revenue: 50_000_000 }), answer).revenue).toMatchObject({
      state: "red",
      arrow: "up",
    });
  });
  it("gray when revenue unknown", () => {
    expect(compare(movie({ revenue: null }), answer).revenue.state).toBe("gray");
  });
});

describe("country", () => {
  it("green when same", () => {
    expect(compare(movie({ originCountry: "US" }), answer).country.state).toBe("green");
  });
  it("red when different", () => {
    expect(compare(movie({ originCountry: "FR" }), answer).country.state).toBe("red");
  });
});

describe("correctness", () => {
  it("marks correct only when ids match", () => {
    expect(compare(movie({ id: 99 }), answer).correct).toBe(true);
    expect(compare(movie({ id: 1 }), answer).correct).toBe(false);
  });
});
