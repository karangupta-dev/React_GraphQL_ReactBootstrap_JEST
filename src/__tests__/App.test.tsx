import "@testing-library/jest-dom";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import App from "../App";
import userWithPosts from "../__mocks__/Posts";
import fetchMock from "jest-fetch-mock";

// Cast fetch to fetchMock to access mock methods
const mockFetch = fetch as typeof fetchMock;

describe("Greeting component", () => {
  beforeEach(() => {
    mockFetch.resetMocks();
  });

  it("should render", () => {
    render(<App />);
    expect(screen.getByText("Provide UserId")).toBeInTheDocument();
  });

  test("renders input and loading indicator, fetches and displays posts", async () => {
    // Mock successful GraphQL user query response
    mockFetch.mockResponseOnce(JSON.stringify(userWithPosts));

    render(<App />);

    const input = screen.getByLabelText(/Provide UserId/i);
    fireEvent.change(input, { target: { value: "47" } });

    // Loading should appear
    expect(screen.getByText(/Loading.../i)).toBeInTheDocument();

    // Wait for posts to appear and loading to disappear
    await waitFor(() => {
      expect(screen.queryByText(/Loading.../i)).not.toBeInTheDocument();
    });

    // Posts and username displayed
    expect(screen.getByText(/Posts of Karan Gupta/i)).toBeInTheDocument();
    expect(screen.getByText("First Post")).toBeInTheDocument();
    expect(screen.getByText("Second Post")).toBeInTheDocument();
  });

  it("should not show post upon when delete is clicked", async () => {
    mockFetch.mockResponseOnce(JSON.stringify(userWithPosts));

    render(<App />);
    fireEvent.change(screen.getByLabelText(/Provide UserId/i), {
      target: { value: "47" },
    });

    // Wait for posts to load
    await waitFor(() =>
      expect(screen.getByText("First Post")).toBeInTheDocument()
    );

    // Mock response for deletePost mutation
    mockFetch.mockResponseOnce(
      JSON.stringify({
        data: {
          deletePost: true,
        },
      })
    );

    // Click delete on first post
    fireEvent.click(screen.getAllByText("Delete")[0]);

    // Wait for the post to be removed
    await waitFor(() => {
      expect(screen.queryByLabelText("First Post")).toBeNull();
    });

    // Second post should still exist
    expect(screen.getByText("Second Post")).toBeInTheDocument();
  });
});
