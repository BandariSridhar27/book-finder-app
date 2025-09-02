import React, { useState } from "react";

export default function BookFinder() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchBooks = async () => {
    if (!query) return setError("Please enter a book title.");
    setLoading(true);
    setError(null);
    setBooks([]);

    try {
      const response = await fetch(
        `https://openlibrary.org/search.json?title=${encodeURIComponent(query)}`
      );
      if (!response.ok) throw new Error("Network response was not okay");
      const data = await response.json();
      if (data.docs.length === 0) {
        setError("No results found.");
      } else {
        setBooks(data.docs.slice(0, 10)); // Show top 10 results
      }
    } catch (err) {
      setError("Failed to fetch results. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-10 px-4 sm:px-6 lg:px-8">
      <h1 className="text-4xl sm:text-5xl font-extrabold mb-8 text-center text-gray-900">
        Book Finder
      </h1>
      <div className="flex mb-6">
        <input
          type="text"
          id="book-title"
          name="book-title"
          className="flex-grow border rounded-l px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter book title"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") searchBooks();
          }}
          aria-label="Book title"
        />
        <button
          onClick={searchBooks}
          className="bg-blue-600 text-white px-4 rounded-r hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Search books"
        >
          Search
        </button>
      </div>

      {loading && (
        <div className="flex justify-center mb-6" role="status" aria-live="polite">
          <svg
            className="animate-spin h-8 w-8 text-blue-600"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-label="Loading"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8z"
            ></path>
          </svg>
        </div>
      )}

      {error && (
        <p
          className="text-center bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-6"
          role="alert"
        >
          {error}
        </p>
      )}

      <ul aria-live="polite">
        {books.map((book) => (
          <li
            key={book.key}
            className="border rounded p-4 mb-4 flex gap-4 items-center focus:outline-none focus:ring-2 focus:ring-blue-500"
            tabIndex="0"
          >
            {book.cover_i ? (
              <img
                src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
                alt={`${book.title} cover`}
                className="w-20 h-30 object-cover"
              />
            ) : (
              <div className="w-20 h-30 bg-gray-300 flex items-center justify-center text-gray-700">
                No Cover
              </div>
            )}
            <div>
              <h2 className="font-semibold text-lg">{book.title}</h2>
              <p className="text-sm text-gray-700">
                {book.author_name ? book.author_name.join(", ") : "Unknown author"}
              </p>
              <p className="text-xs text-gray-500">
                First published: {book.first_publish_year || "N/A"}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
