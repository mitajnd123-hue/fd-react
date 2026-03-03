'use client';

import { useState } from 'react';
import { notification_alert } from '@/utils/notifications';

interface User {
  id: number;
  name: string;
  email: string;
}

export function UserManagementComponent() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '' });

  // Fetch users with notification
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/users');
      const data = await response.json();

      if (!response.ok) {
        notification_alert('danger', data.message || data.error);
        return;
      }

      setUsers(data.data || []);
      notification_alert('success', data.message);
    } catch (error) {
      notification_alert('danger', error instanceof Error ? error.message : 'Network error');
    } finally {
      setLoading(false);
    }
  };

  // Create user with validation
  const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.name || !formData.email) {
      notification_alert('warning', 'Please fill in all fields');
      return;
    }

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        notification_alert('danger', data.message || data.error);
        return;
      }

      notification_alert('success', data.message);

      // Reset form
      setFormData({ name: '', email: '' });

      // Refresh user list
      fetchUsers();
    } catch (error) {
      notification_alert('danger', error instanceof Error ? error.message : 'Request failed');
    }
  };

  // Update user
  const handleUpdateUser = async (userId: number) => {
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        notification_alert('danger', data.message || data.error);
        return;
      }

      notification_alert('success', data.message);

      // Refresh user list
      fetchUsers();
    } catch (error) {
      notification_alert('danger', error instanceof Error ? error.message : 'Update failed');
    }
  };

  // Delete user with confirmation
  const handleDeleteUser = async (userId: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this user?'
    );

    if (!confirmed) {
      notification_alert('info', 'Deletion cancelled');
      return;
    }

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        notification_alert('danger', data.message || data.error);
        return;
      }

      notification_alert('success', data.message);

      // Refresh user list
      fetchUsers();
    } catch (error) {
      notification_alert('danger', error instanceof Error ? error.message : 'Deletion failed');
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>User Management</h1>

      {/* Load Users Button */}
      <button
        onClick={fetchUsers}
        disabled={loading}
        style={{
          padding: '10px 20px',
          marginBottom: '20px',
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? 'Loading...' : 'Load Users'}
      </button>

      <hr />

      {/* Create User Form */}
      <section style={{ marginBottom: '30px' }}>
        <h2>Create New User</h2>
        <form onSubmit={handleCreateUser}>
          <div style={{ marginBottom: '10px' }}>
            <label>Name: </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter name"
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label>Email: </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Enter email"
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            />
          </div>

          <button
            type="submit"
            style={{
              padding: '10px 20px',
              backgroundColor: '#4CAF50',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Create User
          </button>
        </form>
      </section>

      <hr />

      {/* Users List */}
      <section>
        <h2>Users List ({users.length})</h2>
        {users.length === 0 ? (
          <p style={{ color: '#999' }}>No users found. Load users to see the list.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f2f2f2' }}>
                <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>
                  ID
                </th>
                <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>
                  Name
                </th>
                <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>
                  Email
                </th>
                <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{user.id}</td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{user.name}</td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{user.email}</td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    <button
                      onClick={() => handleUpdateUser(user.id)}
                      style={{
                        padding: '5px 10px',
                        marginRight: '5px',
                        backgroundColor: '#2196F3',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user.id)}
                      style={{
                        padding: '5px 10px',
                        backgroundColor: '#f44336',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Test Notifications Button */}
      <section style={{ marginTop: '30px' }}>
        <h2>Test Notifications</h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() =>
              notification_alert('success', 'This is a success message!')
            }
            style={{ padding: '8px 16px', backgroundColor: '#4CAF50', color: 'white' }}
          >
            Success
          </button>
          <button
            onClick={() => notification_alert('danger', 'This is an error message!')}
            style={{ padding: '8px 16px', backgroundColor: '#f44336', color: 'white' }}
          >
            Error
          </button>
          <button
            onClick={() =>
              notification_alert('warning', 'This is a warning message!')
            }
            style={{ padding: '8px 16px', backgroundColor: '#FFC107', color: 'white' }}
          >
            Warning
          </button>
          <button
            onClick={() => notification_alert('info', 'This is an info message!')}
            style={{ padding: '8px 16px', backgroundColor: '#2196F3', color: 'white' }}
          >
            Info
          </button>
        </div>
      </section>
    </div>
  );
}
