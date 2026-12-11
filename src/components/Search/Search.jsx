
import React, { useEffect, useRef, useState } from 'react';
import { searchMovies, searchTv } from '../../api';
import axios from 'axios';
import MoviesCartPoster from '../MoviesCartPoster/MoviesCartPoster';
import { FaChevronRight } from 'react-icons/fa';

const BATCH_SIZE = 20;

export default function Search() {
    const [query, setQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [searchedItems, setSearchedItems] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasMore, setHasMore] = useState(false);
    const [error, setError] = useState('');

    const sourcePageRef = useRef(1);
    const moviePagesRef = useRef(0);
    const tvPagesRef = useRef(0);
    const movieTotalRef = useRef(0);
    const tvTotalRef = useRef(0);

    const requestIdRef = useRef(0);
    const loadingRef = useRef(false);
    const controllerRef = useRef(null);
    const bufferRef = useRef([]);
    const seenRef = useRef(new Set());

    // Debounce input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(query.trim());
        }, 400);

        return () => clearTimeout(timer);
    }, [query]);

    // Reset and load first batch when search changes
    useEffect(() => {
        requestIdRef.current++;
        controllerRef.current?.abort();
        loadingRef.current = false;

        sourcePageRef.current = 1;
        moviePagesRef.current = 0;
        tvPagesRef.current = 0;
        movieTotalRef.current = 0;
        tvTotalRef.current = 0;

        bufferRef.current = [];
        seenRef.current = new Set();

        setSearchedItems([]);
        setHasMore(false);
        setError('');
        setIsLoading(false);

        if (debouncedQuery.length >= 3) {
            loadBatch(true);
        }

        return () => {
            requestIdRef.current++;
            controllerRef.current?.abort();
        };
    }, [debouncedQuery]);

    async function loadBatch(isFirstBatch = false) {
        if (loadingRef.current || debouncedQuery.length < 3) return;

        loadingRef.current = true;
        setIsLoading(true);
        setError('');

        const requestId = ++requestIdRef.current;
        const controller = new AbortController();
        controllerRef.current = controller;

        try {
            // Fetch source pages until we have 20 valid unique results.
            while (bufferRef.current.length < BATCH_SIZE) {
                const sourcePage = sourcePageRef.current;

                const movieHasMore =
                    moviePagesRef.current === 0 ||
                    sourcePage <= moviePagesRef.current;

                const tvHasMore =
                    tvPagesRef.current === 0 ||
                    sourcePage <= tvPagesRef.current;

                if (!movieHasMore && !tvHasMore) break;

                const [movieResponse, tvResponse] = await Promise.all([
                    movieHasMore
                        ? axios.get(searchMovies(debouncedQuery, sourcePage), {
                            signal: controller.signal
                        })
                        : Promise.resolve({ data: { results: [], total_pages: 0, total_results: 0 } }),

                    tvHasMore
                        ? axios.get(searchTv(debouncedQuery, sourcePage), {
                            signal: controller.signal
                        })
                        : Promise.resolve({ data: { results: [], total_pages: 0, total_results: 0 } })
                ]);

                if (
                    controller.signal.aborted ||
                    requestId !== requestIdRef.current
                ) return;

                moviePagesRef.current = movieResponse.data.total_pages || 0;
                tvPagesRef.current = tvResponse.data.total_pages || 0;

                movieTotalRef.current = movieResponse.data.total_results || 0;
                tvTotalRef.current = tvResponse.data.total_results || 0;

                const movies = (movieResponse.data.results || []).map(item => ({
                    ...item,
                    media_type: 'movie'
                }));

                const shows = (tvResponse.data.results || []).map(item => ({
                    ...item,
                    media_type: 'tv'
                }));

                const combined = [...movies, ...shows].sort(
                    (a, b) => (b.popularity || 0) - (a.popularity || 0)
                );

                for (const item of combined) {
                    const key = `${item.media_type}-${item.id}`;

                    if (!seenRef.current.has(key)) {
                        seenRef.current.add(key);
                        bufferRef.current.push(item);
                    }
                }

                sourcePageRef.current++;

                // Stop if both endpoints have finished.
                if (
                    sourcePageRef.current >
                    Math.max(moviePagesRef.current, tvPagesRef.current)
                ) {
                    break;
                }
            }

            if (
                controller.signal.aborted ||
                requestId !== requestIdRef.current
            ) return;

            const batch = bufferRef.current.splice(0, BATCH_SIZE);

            setSearchedItems(previous =>
                isFirstBatch ? batch : [...previous, ...batch]
            );

            const moreMoviePages =
                sourcePageRef.current <= moviePagesRef.current;
            const moreTvPages =
                sourcePageRef.current <= tvPagesRef.current;

            setHasMore(
                bufferRef.current.length > 0 ||
                moreMoviePages ||
                moreTvPages
            );

            console.log('Loaded batch:', batch.length);
            console.log('Total displayed:', isFirstBatch ? batch.length : 'updated');
            console.log('Next source page:', sourcePageRef.current);

        } catch (err) {
            if (
                err.name !== 'CanceledError' &&
                err.name !== 'AbortError' &&
                requestId === requestIdRef.current
            ) {
                console.error('Search error:', err);
                setError('Something went wrong. Please try again.');
            }
        } finally {
            if (requestId === requestIdRef.current) {
                loadingRef.current = false;
                setIsLoading(false);
            }
        }
    }

    return (
        <div className="pt-20 pb-12 text-white app-container">

            <form onSubmit={e => e.preventDefault()}>
                <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search movies and TV shows..."
                    className="bg-zinc-900 border border-zinc-700 w-full my-5 p-3 rounded-2xl text-white outline-none focus:ring-2 focus:ring-red-500 transition"
                />
            </form>

            {searchedItems.length > 0 && (
                <p className="text-zinc-400 text-sm mb-5">
                    Showing{' '}
                    <span className="text-white font-semibold">
                        {searchedItems.length}
                    </span>{' '}
                    movies and TV shows
                </p>
            )}

            <div className="flex gap-2 flex-wrap justify-center items-center">
                {searchedItems.map((item, index) => (
                    <div
                        key={`${item.media_type}-${item.id}`}
                        className="w-fit"
                    >
                        <MoviesCartPoster
                            type={item.media_type}
                            movieDetails={item}
                            index={index + 1}
                        />
                    </div>
                ))}
            </div>

            {error && (
                <p className="text-center text-red-400 py-6">{error}</p>
            )}

            {isLoading && (
                <div className="flex justify-center py-10">
                    <div className="w-9 h-9 border-4 border-zinc-700 border-t-red-500 rounded-full animate-spin" />
                </div>
            )}

            {!isLoading && hasMore && searchedItems.length > 0 && (
                <div className="flex justify-center mt-12">
                    <button
                        onClick={() => loadBatch(false)}
                        className="flex items-center gap-3 px-8 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition"
                    >
                        Load More
                        <FaChevronRight />
                    </button>
                </div>
            )}

            {!isLoading &&
                debouncedQuery.length >= 3 &&
                searchedItems.length === 0 &&
                !error && (
                    <p className="text-center text-zinc-400 py-10">
                        No movies or TV shows found.
                    </p>
                )}

            {query.trim().length < 3 && (
                <p className="text-center text-zinc-500 py-10">
                    Enter at least 3 characters to search.
                </p>
            )}

        </div>
    );
}
