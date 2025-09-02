import React, { useState, useEffect, useRef } from "react";

export default function BookFinder() {
  const [query, setQuery] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const modalRef = useRef(null);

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
        // Filter based on author filter
        const filteredBooks = data.docs.filter((book) =>
          authorFilter === "" ||
          (book.author_name &&
            book.author_name.some((name) =>
              name.toLowerCase().includes(authorFilter.toLowerCase())
            ))
        );

        if (filteredBooks.length === 0) {
          setError("No results found for the specified author filter.");
          setBooks([]);
        } else {
          setBooks(filteredBooks.slice(0, 10));
        }
      }
    } catch (err) {
      setError("Failed to fetch results. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Close modal on outside click
  const handleOutsideClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      setSelectedBook(null);
    }
  };

  // Close modal on ESC key press
  const handleEscKey = (e) => {
    if (e.key === "Escape") {
      setSelectedBook(null);
    }
  };

  useEffect(() => {
    if (selectedBook) {
      document.addEventListener("mousedown", handleOutsideClick);
      document.addEventListener("keydown", handleEscKey);
    } else {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscKey);
    }

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscKey);
    };
  }, [selectedBook]);

  return (
    <div className="max-w-4xl mx-auto mt-10 px-4 sm:px-6 lg:px-8">
      <h1 className="text-4xl sm:text-5xl font-extrabold mb-8 text-center text-gray-900">
        Book Finder
      </h1>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <input
          type="text"
          id="book-title"
          name="book-title"
          className="flex-grow border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter book title"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") searchBooks();
          }}
          aria-label="Book title"
        />
        <input
          type="text"
          id="author-filter"
          name="author-filter"
          className="flex-grow border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Filter by author"
          value={authorFilter}
          onChange={(e) => setAuthorFilter(e.target.value)}
          aria-label="Author filter"
        />
        <button
          onClick={searchBooks}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            onClick={() => setSelectedBook(book)}
            className="border rounded p-4 mb-4 flex gap-4 items-center focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            tabIndex="0"
            role="button"
            aria-pressed={selectedBook === book}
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

      {selectedBook && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          aria-modal="true"
          role="dialog"
        >
          <div
            ref={modalRef}
            className="bg-white rounded-lg p-6 max-w-lg w-full relative"
          >
            <h2 className="text-2xl font-bold mb-4">{selectedBook.title}</h2>
            <p className="mb-2">
              <strong>Author:</strong> {selectedBook.author_name?.join(", ") || "Unknown"}
            </p>
            <p className="mb-4">
              <strong>First Published:</strong> {selectedBook.first_publish_year || "N/A"}
            </p>
            {/* Add more details here if desired */}
            <button
              onClick={() => setSelectedBook(null)}
              className="absolute top-3 right-3 text-gray-600 hover:text-gray-900 focus:outline-none"
              aria-label="Close modal"
            >
              &times;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
