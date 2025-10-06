# ProjectRA - Project Management System

A comprehensive project management system built with React, Node.js, and MongoDB. This application provides project managers with tools to manage projects, tasks, team members, and track progress.

## 🚀 Features

### Project Management
- **Project Board**: Trello-like drag and drop interface for project status management
- **Project Creation**: Create and manage multiple projects
- **Status Tracking**: Track projects through Planning, In Progress, Completed, and On Hold stages
- **Project Deletion**: Remove projects with confirmation dialogs

### Task Management
- **Task Creation**: Create main component tasks with time duration and weight
- **Task Assignment**: Assign tasks to team leaders
- **Drag & Drop**: Move tasks between Planning, In Progress, and Completed columns
- **Task Preview**: Preview tasks before creation

### Team Management
- **Add Members**: Add contributors with specific roles (SE, QA, Developer, UI/UX Designer)
- **Team Formation**: Create teams and assign team leaders
- **Role Assignment**: Assign different roles to team members
- **Workload Analysis**: Identify members working on multiple projects

### User Interface
- **Modern Design**: Clean, responsive UI with Tailwind CSS
- **Drag & Drop**: Smooth drag and drop functionality using @dnd-kit
- **Real-time Updates**: Live updates for project and task status changes
- **Mobile Responsive**: Works on desktop and mobile devices

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **@dnd-kit** for drag and drop functionality
- **Vite** for build tooling

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose
- **JWT** for authentication
- **bcrypt** for password hashing

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- Git

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <your-github-repo-url>
   cd projectra-main
   ```

2. **Install dependencies**
   ```bash
   # Install server dependencies
   cd server
   npm install
   
   # Install client dependencies
   cd ../client
   npm install
   ```

3. **Environment Setup**
   - Create `.env` file in the server directory
   - Add your MongoDB connection string and JWT secret

4. **Run the application**
   ```bash
   # Start the server (from server directory)
   npm run dev
   
   # Start the client (from client directory)
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## 🎯 Usage

### For Project Managers
1. **Login** to your account
2. **Navigate to Projects** to view all projects
3. **Use the Board** for drag and drop project management
4. **Click Manage** on any project to access detailed management
5. **Add Members** and create teams
6. **Create Tasks** and assign them to team leaders

### Project Board Features
- **To Do**: Projects that haven't started yet
- **In Progress**: Projects currently being worked on
- **Done**: Successfully completed projects
- **Blocked**: Projects that are blocked or on hold

## 🔧 API Endpoints

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create new project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task status

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

## 📱 Screenshots

### Project Board
- Drag and drop projects between columns
- Visual project cards with team information
- Manage button for quick navigation

### Project Management Dashboard
- Task management with drag and drop
- Team member management
- Progress tracking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- **Your Name** - *Initial work* - [YourGitHub](https://github.com/yourusername)

## 🙏 Acknowledgments

- React team for the amazing framework
- Tailwind CSS for the utility-first CSS framework
- @dnd-kit for the drag and drop functionality
- MongoDB for the database solution