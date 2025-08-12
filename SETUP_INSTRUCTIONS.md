# Bestway Realty Application Setup Instructions

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or cloud instance)

## Setup Steps

### 1. Install Dependencies

#### Backend Setup

```bash
cd backend
npm install
```

#### Frontend Setup

```bash
cd frontend
npm install
```

### 2. Environment Configuration

Create a `.env` file in the `backend` folder with the following variables:

```env
# MongoDB Connection String
MONGO_URI=mongodb://localhost:27017/realestatedb

# Server Configuration
PORT=5001
NODE_ENV=development

# Firebase Configuration (if needed)
FIREBASE_PROJECT_ID=realestateapp-ef426
```

**Important Notes:**

- Replace `mongodb://localhost:27017/realestatedb` with your actual MongoDB connection string
- If using MongoDB Atlas, use the connection string from your Atlas dashboard
- The Firebase configuration is already set up in the code

### 3. Database Setup

Make sure you have MongoDB running:

- **Local MongoDB**: Install and start MongoDB service
- **MongoDB Atlas**: Use the connection string from your Atlas dashboard

### 4. Running the Application

#### Start Backend Server

```bash
cd backend
npm start
# or for development with auto-restart
npm run dev
```

#### Start Frontend Application

```bash
cd frontend
npm start
```

The application will be available at:

- Frontend: http://localhost:3000
- Backend API: http://localhost:5001

### 5. Firebase Configuration

The Firebase configuration is already set up in the code:

- Frontend: `frontend/src/firebase.jsx`
- Backend: `backend/serviceAccountKey.json.json`

No additional Firebase setup is required.

## Troubleshooting

### Common Issues:

1. **MongoDB Connection Error**

   - Ensure MongoDB is running
   - Check your connection string in `.env`
   - Verify network connectivity if using Atlas

2. **Port Already in Use**

   - Change the PORT in `.env` file
   - Kill processes using the ports

3. **Module Not Found Errors**

   - Run `npm install` in both frontend and backend folders
   - Clear node_modules and reinstall if needed

4. **Firebase Authentication Issues**
   - The Firebase config is already set up
   - Ensure you have internet connectivity

## File Structure

```
Bestway Realty/
├── backend/
│   ├── .env (create this)
│   ├── package.json
│   ├── server.js
│   └── ...
├── frontend/
│   ├── package.json
│   ├── src/
│   └── ...
└── SETUP_INSTRUCTIONS.md
```

## Security Notes

- Never commit `.env` files to version control
- Keep your MongoDB connection string secure
- The Firebase service account key is included but should be secured in production
