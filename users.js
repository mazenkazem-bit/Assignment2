const http = require('http');
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'users.json');

if (!fs.existsSync(filePath)) {
  fs.writeFileSync(filePath, JSON.stringify([]));
}

function getUsersFromFile() {
  const data = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(data || '[]');
}

function saveUsersToFile(users) {
  fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
}

const server = http.createServer((req, res) => {
  const { method, url } = req;
  const urlParts = url.split('/').filter(Boolean);

  res.setHeader('Content-Type', 'application/json');

  // 1. Add User (POST /user)
  if (method === 'POST' && url === '/user') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const newUser = JSON.parse(body);
      const users = getUsersFromFile();

      const exists = users.some(u => u.email === newUser.email);
      if (exists) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ message: "Email already exists." }));
      }

      newUser.id = users.length ? users[users.length - 1].id + 1 : 1;
      users.push(newUser);
      saveUsersToFile(users);

      res.statusCode = 201;
      res.end(JSON.stringify({ message: "User added successfully." }));
    });
    return;
  }

  // 2. Update User (PATCH /user/:id)
  if (method === 'PATCH' && urlParts[0] === 'user' && urlParts.length === 2) {
    const userId = Number(urlParts[1]);
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const updates = JSON.parse(body);
      const users = getUsersFromFile();
      const index = users.findIndex(u => u.id === userId);

      if (index === -1) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ message: "User ID not found." }));
      }

      if (updates.email) {
        const emailExists = users.some((u, i) => u.email === updates.email && i !== index);
        if (emailExists) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ message: "Email already exists." }));
        }
      }

      users[index] = { ...users[index], ...updates };
      saveUsersToFile(users);

      const updatedField = Object.keys(updates)[0] || 'User';
      res.statusCode = 200;
      res.end(JSON.stringify({ message: `User ${updatedField} updated successfully.` }));
    });
    return;
  }

  // 3. Delete User (DELETE /user/:id)
  if (method === 'DELETE' && urlParts[0] === 'user' && urlParts.length === 2) {
    const userId = Number(urlParts[1]);
    const users = getUsersFromFile();
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ message: "User ID not found." }));
    }

    users.splice(index, 1);
    saveUsersToFile(users);

    res.statusCode = 200;
    return res.end(JSON.stringify({ message: "User deleted successfully." }));
  }

  // 4. Get All Users (GET /user)
  if (method === 'GET' && url === '/user') {
    const users = getUsersFromFile();
    res.statusCode = 200;
    return res.end(JSON.stringify(users));
  }

  // 5. Get User by ID (GET /user/:id)
  if (method === 'GET' && urlParts[0] === 'user' && urlParts.length === 2) {
    const userId = Number(urlParts[1]);
    const users = getUsersFromFile();
    const user = users.find(u => u.id === userId);

    if (!user) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ message: "User not found." }));
    }

    res.statusCode = 200;
    return res.end(JSON.stringify(user));
  }

  res.statusCode = 404;
  res.end(JSON.stringify({ message: "Route not found" }));
});

server.listen(3000, () => {
  console.log('Server running on port 3000');
});