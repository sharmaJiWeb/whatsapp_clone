# WhatsApp Clone - Full Stack Web Application

A fully functional WhatsApp-like web application built with Flask, Socket.IO, and modern web technologies. Features real-time messaging, group chats, and a beautiful WhatsApp-inspired UI.

## 🚀 Features

- **Real-time One-to-One Chat**: Instant messaging between users using Socket.IO
- **Group Chat**: Multiple users can chat in real-time with Socket.IO rooms
- **WhatsApp-like UI**: Modern, responsive interface matching WhatsApp's design
- **Call History**: UI for call history (ready for WebRTC integration)
- **Responsive Design**: Works perfectly on mobile, tablet, and desktop
- **User Authentication**: Simple login system with demo users
- **Settings Page**: Complete settings interface

## 📁 Project Structure

```
whatsapp-clone/
│
├── app.py                      # Main Flask application
├── requirements.txt            # Python dependencies
├── README.md                   # This file
│
├── templates/                  # HTML templates
│   ├── base.html              # Base template (navbar, tabs)
│   ├── login.html             # Login page
│   ├── chats.html             # Chats list page
│   ├── chat.html              # One-to-one chat page
│   ├── groups.html            # Groups list page
│   ├── group_chat.html        # Group chat page
│   ├── calls.html             # Call history page
│   └── settings.html          # Settings page
│
└── static/                     # Static files
    ├── css/
    │   └── style.css          # Main stylesheet
    ├── js/
    │   └── app.js             # All JavaScript in one file
    └── images/
        └── whatsapp-logo.png  # WhatsApp logo
```

## 🛠️ Installation & Setup

### Prerequisites

- Python 3.7 or higher
- pip (Python package installer)

### Step 1: Clone or Download the Project

```bash
# If using git
git clone <repository-url>
cd whatsapp-clone

# Or download and extract the ZIP file
```

### Step 2: Create Project Folders

Create the following folder structure:

```bash
mkdir -p templates static/css static/js static/images
```

### Step 3: Install Dependencies

Create a `requirements.txt` file with:

```txt
Flask==3.0.0
Flask-SocketIO==5.3.5
python-socketio==5.10.0
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### Step 4: Add WhatsApp Logo

Create a simple logo placeholder or download a WhatsApp logo:

**Option 1: Create a placeholder image**
- Create a 200x200px green circle PNG
- Save it as `static/images/whatsapp-logo.png`

**Option 2: Use CSS background**
- The logo is already styled with a green background in CSS
- You can leave the image file and it will show a green circle

### Step 5: Run the Application

```bash
python app.py
```

The application will start on `http://localhost:5000`

## 📱 How to Use

### 1. Login
- Open `http://localhost:5000` in your browser
- Select any demo user from the dropdown
- Click "Sign In"

### 2. Navigation
- **Chats Tab**: View all users and start one-to-one conversations
- **Groups Tab**: View and join group conversations
- **Calls Tab**: View call history (UI only)

### 3. One-to-One Chat
- Click on any user from the Chats list
- Type your message and click "Send" or press Enter
- Messages appear instantly in real-time

### 4. Group Chat
- Click on any group from the Groups list
- Send messages that all group members can see in real-time
- Multiple users can chat simultaneously

### 5. Testing Real-Time Features
To see real-time messaging in action:
1. Open the app in two different browsers (or one normal + one incognito window)
2. Login as different users in each browser
3. Start chatting - messages will appear instantly in both windows!

## 👥 Demo Users

The application comes with 4 demo users:

- **user1**: Alice Johnson
- **user2**: Bob Smith
- **user3**: Charlie Brown
- **user4**: Diana Prince

## 🎨 UI Features

### Navigation Bar
- WhatsApp logo on the left
- App name "WhatsApp"
- 3-dot hamburger menu on the right
- Dropdown menu with:
  - New Group
  - Settings
  - Logout

### Tabs
- Chats (all users)
- Groups (group conversations)
- Calls (call history)

### Chat Features
- Online/offline status indicators
- Message timestamps
- Sent/received message distinction
- Smooth animations
- Auto-scroll to latest messages

## 🔧 Customization

### Adding More Users

Edit `app.py`:

```python
users = {
    'user1': {'name': 'Alice Johnson', 'status': 'online'},
    'user2': {'name': 'Bob Smith', 'status': 'offline'},
    # Add more users here
    'user5': {'name': 'Your Name', 'status': 'online'},
}
```

### Adding More Groups

Edit `app.py`:

```python
groups = {
    'group1': {'name': 'Family', 'members': ['user1', 'user2', 'user3']},
    # Add more groups here
    'group3': {'name': 'New Group', 'members': ['user1', 'user5']},
}
```

### Changing Colors

Edit `static/css/style.css`:

```css
/* Primary WhatsApp green */
background-color: #25d366;

/* Dark theme background */
background-color: #111b21;

/* Navbar background */
background-color: #202c33;
```

## 📱 Mobile Responsiveness

The application is fully responsive:

- **Desktop (1000px+)**: Full chat interface with sidebar
- **Tablet (768px-999px)**: Optimized layout
- **Mobile (< 768px)**: Mobile-first design, hide app name on small screens

## 🔮 Future Enhancements

Ready for implementation:

1. **WebRTC Integration**: Video/audio calling
2. **Database Integration**: Replace in-memory storage with SQLite/PostgreSQL
3. **File Upload**: Share images, documents, videos
4. **User Registration**: Allow users to create accounts
5. **Profile Pictures**: Upload custom avatars
6. **Message Deletion**: Delete messages
7. **Read Receipts**: Blue ticks for read messages
8. **Typing Indicators**: "User is typing..." status
9. **Push Notifications**: Browser notifications for new messages
10. **Voice Messages**: Record and send voice notes

## 🐛 Troubleshooting

### Port Already in Use
If port 5000 is already in use, change it in `app.py`:

```python
socketio.run(app, debug=True, port=5001)  # Change to any available port
```

### Socket.IO Connection Issues
Make sure you're accessing the app via `http://localhost:5000` and not `127.0.0.1:5000`

### Messages Not Updating in Real-Time
1. Check if JavaScript console shows any errors
2. Ensure Socket.IO CDN is accessible
3. Try hard refresh (Ctrl + Shift + R)

## 📄 License

This is a learning project. Feel free to use, modify, and distribute as you wish.

## 🤝 Contributing

This is a beginner-friendly project. Contributions are welcome!

## 📧 Support

For issues or questions, please open an issue on the project repository.

---

**Happy Coding! 🚀**

Built with ❤️ using Flask and Socket.IO