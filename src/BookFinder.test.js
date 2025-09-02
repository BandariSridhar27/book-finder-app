import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import BookFinder from "./BookFinder";

// Mock fetch globally
beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  jest.resetAllMocks();
});

test("renders search inputs and button", () => {
  render(<BookFinder />);
  expect(screen.getByPlaceholderText(/Enter book title/i)).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/Filter by author/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /search books/i })).toBeInTheDocument();
});

test("shows error if search is triggered with empty book title", async () => {
  render(<BookFinder />);
  fireEvent.click(screen.getByRole("button", { name: /search books/i }));

  await waitFor(() => {
    expect(screen.getByText(/please enter a book title/i)).toBeInTheDocument();
  });
});

test("displays loading spinner on search", async () => {
  fetch.mockResolvedValue({
    ok: true,
    json: async () => ({ docs: [] }),
  });

  render(<BookFinder />);
  fireEvent.change(screen.getByPlaceholderText(/Enter book title/i), {
    target: { value: "harry potter" },
  });
  fireEvent.click(screen.getByRole("button", { name: /search books/i }));

  expect(screen.getByLabelText(/loading/i)).toBeInTheDocument();
});

test("displays results after successful fetch with author filter", async () => {
  fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      docs: [
        {
          key: "OL1M",
          title: "Harry Potter and the Philosopher's Stone",
          author_name: ["J. K. Rowling"],
          first_publish_year: 1997,
          cover_i: 12345,
        },
        {
          key: "OL2M",
          title: "Some Other Book",
          author_name: ["Unknown Author"],
          first_publish_year: 2000,
          cover_i: null,
        },
      ],
    }),
  });

  render(<BookFinder />);
  fireEvent.change(screen.getByPlaceholderText(/Enter book title/i), {
    target: { value: "harry" },
  });
  fireEvent.change(screen.getByPlaceholderText(/Filter by author/i), {
    target: { value: "Rowling" },
  });
  fireEvent.click(screen.getByRole("button", { name: /search books/i }));

  await waitFor(() => {
    expect(screen.getByText(/harry potter/i)).toBeInTheDocument();
    expect(screen.queryByText(/some other book/i)).not.toBeInTheDocument();
  });
});

test("opens and closes book details modal on item click and close button", async () => {
  fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      docs: [
        {
          key: "OL1M",
          title: "Harry Potter and the Philosopher's Stone",
          author_name: ["J. K. Rowling"],
          first_publish_year: 1997,
          cover_i: 12345,
        },
      ],
    }),
  });

  render(<BookFinder />);
  fireEvent.change(screen.getByPlaceholderText(/Enter book title/i), {
    target: { value: "harry" },
  });
  fireEvent.click(screen.getByRole("button", { name: /search books/i }));

  const bookItem = await screen.findByText(/harry potter/i);
  fireEvent.click(bookItem);

  expect(screen.getByRole("dialog")).toBeInTheDocument();

  const closeButton = screen.getByLabelText(/close modal/i);
  fireEvent.click(closeButton);

  await waitFor(() => {
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
