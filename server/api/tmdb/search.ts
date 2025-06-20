import { TMDB_API_KEY } from "~/server/utils/constants";

interface TMDBMovie {
  id: number;
  title: string;
  release_date: string;
  poster_path: string | null;
}

interface TMDBResponse {
  results: TMDBMovie[];
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const searchQuery = query.q as string;

  if (!searchQuery) {
    throw createError({
      statusCode: 400,
      message: "Search query is required",
    });
  }

  try {
    const response = await $fetch<TMDBResponse>(
      `https://api.themoviedb.org/3/search/movie`,
      {
        params: {
          api_key: TMDB_API_KEY,
          query: searchQuery,
          language: "en-US",
          page: 1,
          include_adult: false,
        },
      }
    );

    return {
      results: response.results.map((movie) => ({
        id: movie.id,
        title: movie.title,
        releaseDate: movie.release_date,
        posterPath: movie.poster_path
          ? `https://image.tmdb.org/t/p/w92${movie.poster_path}`
          : null,
      })),
    };
  } catch (error) {
    console.error("TMDB API error:", error);
    throw createError({
      statusCode: 500,
      message: "Failed to fetch films from TMDB",
    });
  }
});
