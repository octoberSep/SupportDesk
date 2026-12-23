
import './App.css';
import { useState, useEffect } from 'react';

function App() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loggedIn, setLoggedIn] = useState(
    Boolean(localStorage.getItem('supportdesk_token'))
  );
  const [message, setMessage] = useState('');
  const [tickets, setTickets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Hardware');
  const [priority, setPriority] = useState('Medium');

  const savedUsername = localStorage.getItem('supportdesk_username');
  const isAdmin = savedUsername === 'supportDesk_admin';

  // Fetch tickets
  useEffect(() => {
    const fetchTickets = async () => {
      const token = localStorage.getItem('supportdesk_token');

      try {
        const response = await fetch(
          'http://127.0.0.1:8000/api/tickets/',
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setTickets(data);
        }
      } catch (error) {
        console.error('Error fetching tickets:', error);
      }
    };

    if (loggedIn) {
      fetchTickets();
    }
  }, [loggedIn]);

  // Fetch support users
  useEffect(() => {
    const fetchUsers = async () => {
      const token = localStorage.getItem('supportdesk_token');

      try {
        const response = await fetch(
          'http://127.0.0.1:8000/api/tickets/users/',
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setUsers(data);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    if (loggedIn && isAdmin) {
      fetchUsers();
    }
  }, [loggedIn, isAdmin]);

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('Signing in...');

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/tickets/login/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('supportdesk_token', data.token);
        localStorage.setItem('supportdesk_username', data.username);
        setLoggedIn(true);
        setMessage('');
      } else {
        setMessage(data.error || 'Login failed.');
      }
    } catch {
      setMessage('Cannot connect to Django server.');
    }
  };

  // Logout
  const handleLogout = () => {
    if (!window.confirm('Are you sure you want to log out?')) {
  return;
}
    localStorage.removeItem('supportdesk_token');
    localStorage.removeItem('supportdesk_username');

    setLoggedIn(false);
    setPassword('');
    setTickets([]);
    setUsers([]);
    setSearchTerm('');
    setStatusFilter('All');
    setSelectedTicket(null);
    setMessage('');
  };

  // Create ticket
  const handleCreateTicket = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('supportdesk_token');

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/tickets/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            title,
            description,
            category,
            priority,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setTickets((previousTickets) => [data, ...previousTickets]);
        setTitle('');
        setDescription('');
        setCategory('Hardware');
        setPriority('Medium');
        setShowForm(false);
        alert('Ticket created successfully!');
      } else {
        alert(JSON.stringify(data));
      }
    } catch (error) {
      console.error(error);
      alert('Could not connect to the server.');
    }
  };

  // Update ticket status
  const handleStatusChange = async (ticketId, newStatus) => {
    const token = localStorage.getItem('supportdesk_token');

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/tickets/${ticketId}/`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (response.ok) {
        const updatedTicket = await response.json();

        setTickets((prevTickets) =>
          prevTickets.map((ticket) =>
            ticket.id === ticketId ? updatedTicket : ticket
          )
        );

        setSelectedTicket((previousTicket) =>
          previousTicket?.id === ticketId
            ? updatedTicket
            : previousTicket
        );
      } else {
        alert('Could not update ticket status.');
      }
    } catch (error) {
      console.error(error);
      alert('Something went wrong.');
    }
  };

  // Assign ticket to support user
  const handleAssignTicket = async (ticketId, userId) => {
    const token = localStorage.getItem('supportdesk_token');

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/tickets/${ticketId}/`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            assigned_to: userId || null,
          }),
        }
      );

      if (response.ok) {
        const updatedTicket = await response.json();

        setTickets((prevTickets) =>
          prevTickets.map((ticket) =>
            ticket.id === ticketId ? updatedTicket : ticket
          )
        );

        setSelectedTicket((previousTicket) =>
          previousTicket?.id === ticketId
            ? updatedTicket
            : previousTicket
        );
      } else {
        alert('Could not assign ticket.');
      }
    } catch (error) {
      console.error(error);
      alert('Something went wrong.');
    }
  };

  if (loggedIn) {
    const totalTickets = tickets.length;

    const openTickets = tickets.filter(
      (ticket) => ticket.status === 'Open'
    ).length;

    const inProgressTickets = tickets.filter(
      (ticket) => ticket.status === 'In Progress'
    ).length;

    const resolvedTickets = tickets.filter(
      (ticket) => ticket.status === 'Resolved'
    ).length;

    const filteredTickets = tickets.filter((ticket) => {
      const matchesSearch =
        ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.category.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'All' || ticket.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    return (
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>SupportDesk</h1>

          <div>
            <span>Welcome, {savedUsername}</span>
            <button onClick={handleLogout}>Logout</button>
          </div>
        </header>

        <main className="dashboard-content">
          <h2>Dashboard</h2>
          <p>Here's an overview of your IT support tickets.</p>

          <button
            className="create-ticket-btn"
            onClick={() => setShowForm(!showForm)}
          >
            + Create New Ticket
          </button>

          {showForm && (
            <form
              className="create-ticket-form"
              onSubmit={handleCreateTicket}
            >
              <h2>Submit a Support Ticket</h2>

              <label>Ticket Title</label>
              <input
                type="text"
                placeholder="Example: Laptop not starting"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <label>Description</label>
              <textarea
                placeholder="Describe your IT issue..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />

              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Hardware">Hardware</option>
                <option value="Software">Software</option>
                <option value="Network">Network</option>
                <option value="Other">Other</option>
              </select>

              <label>Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>

              <button type="submit">Submit Ticket</button>
            </form>
          )}

          <section className="stats">
            <div className="stat-card">
              <h3>Total Tickets</h3>
              <strong>{totalTickets}</strong>
            </div>

            <div className="stat-card">
              <h3>Open Tickets</h3>
              <strong>{openTickets}</strong>
            </div>

            <div className="stat-card">
              <h3>In Progress</h3>
              <strong>{inProgressTickets}</strong>
            </div>

            <div className="stat-card">
              <h3>Resolved</h3>
              <strong>{resolvedTickets}</strong>
            </div>
          </section>

          {/* Recent Tickets */}
          <section className="ticket-section">
            <h2>Recent Tickets</h2>

            <div className="ticket-filters">
              <input
                type="text"
                placeholder="Search tickets by title or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="ticket-search"
              />

              <button
                onClick={() => setSearchTerm('')}
                className="clear-search"
              >
                Clear Search
              </button>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="status-filter"
              >
                <option value="All">All Tickets</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            {tickets.length === 0 ? (
              <p>No tickets available yet.</p>
            ) : filteredTickets.length === 0 ? (
              <p>No matching tickets found.</p>
            ) : (
              <div className="ticket-list">
                {filteredTickets.map((ticket) => (
                  <div className="ticket-item" key={ticket.id}>
                    <div>
                      <h3
                        onClick={() => setSelectedTicket(ticket)}
                        style={{
                          cursor: 'pointer',
                          color: '#2563eb',
                        }}
                      >
                        #{ticket.id} - {ticket.title}
                      </h3>

                      <p>{ticket.category}</p>

                      <p>
                        Submitted by: {ticket.created_by_name}
                      </p>

                      <p>
                        Assigned to: {ticket.assigned_to_name || 'Not assigned'}
                      </p>
                    </div>

                    <div className="ticket-details">
                      <span className={`priority-badge priority-${ticket.priority.toLowerCase()}`}>
  {ticket.priority}
</span>

                      <select
                        value={ticket.status}
                        onChange={(e) =>
                          handleStatusChange(ticket.id, e.target.value)
                        }
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>

                      {isAdmin && (
                        <select
                          value={ticket.assigned_to || ''}
                          onChange={(e) =>
                            handleAssignTicket(ticket.id, e.target.value)
                          }
                        >
                          <option value="">Unassigned</option>

                          {users.map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.username}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Ticket Details */}
          {selectedTicket && (
            <div className="ticket-detail-panel">
              <button onClick={() => setSelectedTicket(null)}>
                Close Details
              </button>

              <h2>Ticket Details</h2>

              <h3>
                #{selectedTicket.id} - {selectedTicket.title}
              </h3>

              <p>
                <strong>Description:</strong>
                <br />
                {selectedTicket.description}
              </p>

              <p>
                <strong>Category:</strong> {selectedTicket.category}
              </p>

              <p>
                <strong>Priority:</strong> {selectedTicket.priority}
              </p>

              <p>
                <strong>Status:</strong> {selectedTicket.status}
              </p>

              <p>
                <strong>Submitted by:</strong>{' '}
                {selectedTicket.created_by_name}
              </p>

              <p>
                <strong>Assigned to:</strong>{' '}
                {selectedTicket.assigned_to_name || 'Not assigned'}
              </p>

              <p>
                <strong>Created:</strong>{' '}
                {new Date(selectedTicket.created_at).toLocaleString()}
              </p>

              <p>
                <strong>Resolved:</strong>{' '}
                {selectedTicket.resolved_at
                  ? new Date(selectedTicket.resolved_at).toLocaleString()
                  : 'Not resolved yet'}
              </p>
            </div>
          )}
        </main>
      </div>
    );
  }

  // Login page
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand">
          <div className="brand-icon">S</div>
          <h1>SupportDesk</h1>
        </div>

        <h2>Welcome back!</h2>

        <p className="subtitle">
          Sign in to access your IT support portal.
        </p>

        <form onSubmit={handleLogin}>
          <label>Username</label>

          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Sign In</button>
        </form>

        {message && <p className="register">{message}</p>}
      </div>
    </div>
  );
}

export default App;
