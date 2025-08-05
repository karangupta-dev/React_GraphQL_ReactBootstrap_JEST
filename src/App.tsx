import { Container, Col, Table, Form } from "react-bootstrap";
import "./styles.css";
import { useEffect, useState } from "react";

export default function App() {
  const [userId, setUserId] = useState(null);
  const [username, setUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    getPosts();
  }, [userId]);

  const getPosts = async () => {
    if (isLoading || !userId) {
      return;
    }

    const query = `query{
        user(id: ${userId}) {
          id
          name
          email
          posts {
            data {
              id
              title
            }
          }
        }
    }`;

    setIsLoading(true);

    await fetch("https://graphqlzero.almansi.me/api", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({ query }),
    })
      .then((response) => {
        handleResponse(response);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleResponse = async (response) => {
    const formattedResponse = await response.json();

    if (response.status !== 200) {
      console.error("Error while fetching posts:", formattedResponse.errors);
    } else {
      const {
        data: {
          user: { email, name, posts },
        },
      } = formattedResponse;

      const postsData = posts.data || [];

      setPosts(postsData);
      setUsername(name);
    }
  };

  const deletePost = async (postId) => {
    if (isLoading || !postId) {
      return;
    }

    const query = `mutation{
      deletePost(id: ${postId})  
    }`;

    setIsLoading(true);

    await fetch("https://graphqlzero.almansi.me/api", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({ query }),
    })
      .then(async (response) => {
        const formattedResponse = await response.json();
        if (formattedResponse?.data?.deletePost) {
          posts.splice(
            posts.findIndex((p) => p.id === postId),
            1
          );
          setPosts(posts);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <Container className="mt-5">
      <Form.Group as={Col} className="mb-3">
        <Form.Label  htmlFor="userIdInput"  column sm="3">
          Provide UserId
        </Form.Label>
        <Col sm="8">
          <Form.Control
            as="input"
            id="userIdInput"
            maxLength={3}
            onChange={(e) => setUserId(e.target.value)}
          />
        </Col>
      </Form.Group>

      {isLoading && <div>Loading...</div>}

      {!!posts.length && (
        <>
          <span>Posts of {username} </span>

          <Table striped bordered hover>
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post, index) => {
                return (
                  <tr key={index}>
                    <td>{post.id}</td>
                    <td>{post.title}</td>
                    <td>
                      <span
                        style={{ cursor: "pointer" }}
                        className="text-primary"
                        onClick={() => deletePost(post.id)}
                      >
                        Delete
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </>
      )}
    </Container>
  );
}
